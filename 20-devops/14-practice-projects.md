# Chapter 162 — 5 DevOps Practice Projects

## 📖 How to Use This Chapter

Interviewers trust projects more than certificates. Build these **in order**. Each one adds a new layer to the one before, and by Project 5 you have a full story: *"I built, shipped, secured and monitored an application end to end."*

Tips that apply to every project:
- Put each in its **own GitHub repo** with a clear `README.md` (what it is, an architecture diagram, how to run it, what you learned).
- Show **failures and trade-offs**: "I chose X over Y because…". This is what interviewers probe.
- Use the **free tier** and **destroy resources** when done (`terraform destroy`). Set a billing alert first.
- Use your own MERN app as the sample app. You already know it, so you can focus on the DevOps layer.

| # | Project | Level | Time | Main skills |
|---|---|---|---|---|
| 1 | Dockerise a MERN app | Beginner | 3–4 days | Docker, Compose, nginx |
| 2 | CI/CD pipeline to a cloud server | Beginner–Intermediate | 1 week | GitHub Actions, registry, SSH/AWS, rollback |
| 3 | AWS infrastructure with Terraform | Intermediate | 1–2 weeks | Terraform, VPC, EC2/ECS, RDS, ALB |
| 4 | Kubernetes + GitOps deployment | Intermediate–Advanced | 2 weeks | K8s, Helm, Argo CD, HPA, ingress |
| 5 | Monitoring, alerting & incident drill | Advanced | 1–2 weeks | Prometheus, Grafana, Loki, SLOs, DevSecOps |

---

## 🥇 Project 1 — Dockerise a MERN App

**Goal:** make the app run with **one command** on any machine.

**What you build**
- Multi-stage Dockerfile for the **React frontend** (build, then serve static files with nginx).
- Multi-stage Dockerfile for the **Node API** (production dependencies only, non-root user, health check).
- `docker-compose.yml` with `web`, `api`, `mongo` (with a volume), healthchecks and `depends_on`.
- `.dockerignore` files and a `.env.example` (never commit the real `.env`).

**Steps**
1. Write the API Dockerfile (see the Docker chapter) and add `GET /health`.
2. Frontend Dockerfile: stage 1 `npm run build`, stage 2 `nginx:alpine` copies `build/`.
3. nginx config: serve the SPA (`try_files $uri /index.html`) and proxy `/api` to the `api` service.
4. Compose file, then `docker compose up --build`.
5. Shrink the images and record the before/after size.

```dockerfile
# frontend/Dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

```nginx
# frontend/nginx.conf
server {
  listen 80;
  root /usr/share/nginx/html;
  location / { try_files $uri /index.html; }
  location /api/ { proxy_pass http://api:5000/; }
}
```

**Done when:** a stranger clones the repo, runs `docker compose up`, and the app works; images are small; the API runs as non-root.

**Interview talking points:** layer caching, multi-stage builds, why containers cannot use `localhost` to reach each other, volumes, image size reduction (give your real numbers).

**Stretch:** scan the images with Trivy and fix the findings.

---

## 🥈 Project 2 — CI/CD Pipeline to a Cloud Server

**Goal:** `git push` to `main` → tested, built and live, with no manual steps and a safe way back.

**What you build**
- GitHub Actions workflow: lint → test → build image → scan → push to registry (GHCR or ECR).
- Deployment to a small server (an EC2 or any VPS) over SSH, or to ECS.
- **Staging** first, then **production** behind a manual approval (GitHub Environments).
- Health check after deploy and **automatic rollback** if it fails.
- Pull request pipeline that runs tests only; `main` is protected.

**Steps**
1. Branch protection: require PR, require checks to pass.
2. Pipeline from the CI/CD chapter; tag images with the commit SHA.
3. Server: install Docker, create a deploy user, and add an SSH key as a pipeline secret (later upgrade to OIDC or SSM).
4. Deploy script pulls the new image, starts it, and checks `/health`.
5. If the health check fails, start the previous image tag.
6. Add Slack or email notification on failure.

```bash
#!/usr/bin/env bash
# deploy.sh  (runs on the server)
set -euo pipefail
NEW="$1"                                   # image tag = commit sha
PREV="$(cat /opt/app/current_tag 2>/dev/null || true)"

docker pull "ghcr.io/me/api:$NEW"
docker rm -f api || true
docker run -d --name api -p 3000:3000 --env-file /opt/app/.env "ghcr.io/me/api:$NEW"

for i in {1..15}; do
  if curl -fs http://localhost:3000/health >/dev/null; then
    echo "$NEW" > /opt/app/current_tag
    echo "Deployed $NEW"; exit 0
  fi
  sleep 2
done

echo "Health check failed, rolling back to $PREV"
docker rm -f api || true
[ -n "$PREV" ] && docker run -d --name api -p 3000:3000 --env-file /opt/app/.env "ghcr.io/me/api:$PREV"
exit 1
```

**Done when:** you can make a small code change, merge it, and watch it reach production; and you can **deliberately break** a release and see it roll back by itself.

**Interview talking points:** build once and promote, tagging with SHA, why manual approval, secrets handling, rollback story, how you would make it zero-downtime next (blue/green).

**Stretch:** replace SSH keys with OIDC; add a blue/green switch in nginx.

---

## 🥉 Project 3 — AWS Infrastructure with Terraform

**Goal:** build a production-style environment from an empty AWS account with `terraform apply`, and remove it with `terraform destroy`.

**What you build**
- Remote state: S3 bucket + locking, encrypted.
- **VPC** with 2 public and 2 private subnets in 2 AZs, Internet Gateway, one NAT gateway.
- **ALB** in public subnets, target group with health checks.
- App on **ECS Fargate** (or an Auto Scaling Group of EC2) in private subnets.
- **RDS** (or MongoDB Atlas via a peering/private endpoint) in private subnets.
- IAM roles (least privilege), security groups, **Secrets Manager** for DB credentials.
- Separate `dev` and `prod` using the same **modules** with different variables.
- Billing budget and alarm created by Terraform too.

**Steps**
1. Bootstrap the state bucket (one-time).
2. Write modules: `network`, `database`, `app`, `monitoring`.
3. `environments/dev` and `environments/prod` call the modules.
4. Add a pipeline: PR runs `fmt`, `validate`, `tfsec`/Checkov and `plan` (comment on the PR). Merge triggers `apply` after approval.
5. Practise: change something in the console, run `plan`, observe the **drift**, and fix it.

```hcl
# environments/dev/main.tf
module "network" {
  source   = "../../modules/network"
  env      = "dev"
  vpc_cidr = "10.10.0.0/16"
  azs      = ["ap-south-1a", "ap-south-1b"]
}

module "app" {
  source          = "../../modules/app"
  env             = "dev"
  vpc_id          = module.network.vpc_id
  private_subnets = module.network.private_subnet_ids
  public_subnets  = module.network.public_subnet_ids
  image           = "123456789012.dkr.ecr.ap-south-1.amazonaws.com/api:1.0.0"
  desired_count   = 2
}
```

**Done when:** a fresh account gets the whole stack with two commands; the database is unreachable from the internet; destroy leaves no leftover cost.

**Interview talking points:** state and locking, modules, drift, why private subnets, NAT cost, security groups chaining (ALB → app → DB), least-privilege IAM, `prevent_destroy` on the database.

**Stretch:** add a CloudFront + S3 front end, WAF, and an S3 lifecycle policy; write a cost estimate in the README.

---

## 🏅 Project 4 — Kubernetes + GitOps Deployment

**Goal:** run a multi-service app on Kubernetes where **a git commit is the only way** to change production.

**What you build**
- A cluster: `kind` or `minikube` locally, or **EKS/GKE/AKS** (use the free credits, then delete).
- Manifests for `api`, `web`, and a database (or use a managed one) with **Deployments, Services, Ingress, ConfigMap, Secret**.
- **Probes**, resource requests and limits, **HPA**, and a PodDisruptionBudget.
- **Helm chart** (or Kustomize overlays) with `values-dev.yaml` and `values-prod.yaml`.
- **Argo CD** syncing from a config repo, with auto-sync and self-heal.
- CI that builds an image and **opens a commit** updating the image tag in the config repo.
- **NetworkPolicy** default-deny, non-root containers, and **cert-manager** for TLS.

**Steps**
1. Create the cluster and install an ingress controller (nginx).
2. Write plain manifests first and get the app working.
3. Convert them into a Helm chart.
4. Install Argo CD and create an `Application` pointing to the config repo.
5. Wire CI → image tag bump → Argo CD sync.
6. Generate load (`hey`, `k6`) and **watch HPA scale up**, then scale down.
7. **Failure drill:** delete a pod, drain a node, break the readiness probe, push a bad image. Document what happened and how Kubernetes or Argo CD responded.

```yaml
# argocd/application.yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop-prod
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/me/shop-config.git
    targetRevision: main
    path: charts/shop
    helm:
      valueFiles: [values-prod.yaml]
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated:
      prune: true        # remove things deleted from git
      selfHeal: true     # undo manual kubectl changes
    syncOptions: [CreateNamespace=true]
```

**Done when:** you change the replica count or image tag in git and the cluster follows within minutes; a manual `kubectl edit` is reverted automatically; the app survives a node drain without errors.

**Interview talking points:** reconciliation loop, probes, requests vs limits, why GitOps is safer (pull model, audit trail), rollback via `git revert`, debugging `CrashLoopBackOff` using your drill notes.

**Stretch:** canary releases with Argo Rollouts; sealed secrets or External Secrets; Kyverno policy that blocks `:latest` and root containers.

---

## 🏆 Project 5 — Monitoring, Alerting, Security & an Incident Drill

**Goal:** prove you can **run** a system, not just deploy it.

**What you build**
- **Prometheus + Grafana** (use the `kube-prometheus-stack` Helm chart) monitoring Project 4's cluster and app.
- App metrics with `prom-client` (request rate, errors, duration histogram).
- Dashboards: **RED** for the service, **USE** for nodes, and one overview with the golden signals.
- **Loki** (or ELK) for centralised structured logs with trace/request IDs.
- **OpenTelemetry + Jaeger/Tempo** traces across two services (optional but impressive).
- **SLO:** for example, 99.5% of requests succeed and 95% are under 500 ms. Alerts based on **error-budget burn rate**.
- **Alertmanager** routing to Slack/email, each alert linking to a **runbook**.
- **Security gates** in CI: Gitleaks, `npm audit`, Trivy image scan, Checkov on IaC, SBOM, and Cosign image signing.
- **Backup & restore test** for the database.

**The incident drill (the most valuable part)**
1. Write down your SLO and the dashboards you expect to show trouble.
2. **Break something on purpose:** release a version with a slow database query, or kill the database pod, or add 2 s latency.
3. Let your alert fire, **follow your own runbook**, mitigate (rollback), and restore.
4. Write a **blameless postmortem** (timeline, impact, root cause, what went well/badly, action items) and implement at least two action items.

```promql
# SLO dashboard queries
# Availability over 30 days:
1 - (
  sum(increase(http_request_duration_seconds_count{status=~"5.."}[30d]))
  / sum(increase(http_request_duration_seconds_count[30d]))
)

# 95th percentile latency:
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

**Done when:** an alert pages you before you notice manually; one failed drill produced a written postmortem and a real improvement; a vulnerable dependency or leaked test secret is blocked in CI.

**Interview talking points:** SLIs/SLOs and error budgets, alert quality (symptoms, not causes), cardinality, how you found the root cause using metrics → logs → traces, the postmortem, and the security pipeline.

**Stretch:** chaos testing (Chaos Mesh), automatic rollback on SLO breach, per-team cost dashboard.

---

## ✅ After the Five Projects

**Resume bullets (write them with your real numbers):**
- "Built a CI/CD pipeline with GitHub Actions that reduced deployment time from 45 minutes (manual) to 8 minutes, with automated rollback on failed health checks."
- "Provisioned a multi-AZ AWS environment with Terraform modules (VPC, ALB, ECS, RDS); recreated the full stack from scratch in 12 minutes."
- "Deployed a microservice app on Kubernetes with Argo CD GitOps; HPA scaled 3→9 pods under load with zero failed requests."
- "Defined SLOs and burn-rate alerts with Prometheus; ran a failure drill and cut recovery time from 25 to 6 minutes by adding a runbook and automated rollback."

**How to present a project in an interview (60 seconds):**
1. *Problem:* what you wanted to prove or solve.
2. *Architecture:* draw it in 5 boxes.
3. *Hardest problem and how you solved it.*
4. *What you would improve next.*

**Order of importance for jobs:** Projects 2 and 3 get you most interviews, 4 makes you competitive for Kubernetes roles, and 5 sets you apart from other candidates.

---

[← DevOps Rapid-Fire Q&A](13-devops-rapid-fire-qa.md) | [Index](../README.md)
