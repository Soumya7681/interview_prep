# Chapter 148 — DevOps Engineer Roadmap

## 📖 Definition

A **DevOps engineer** builds and runs the road between a developer's laptop and production. You automate building, testing, releasing and monitoring so that shipping software is fast, safe and boring.

Simple way to say it in an interview: *"Developers write the code. I make sure that code can be built, tested, deployed and watched automatically, and rolled back if it breaks."*

## 🔍 Market Reality

- Every company that ships software needs this role, from 5-person startups to banks. Supply is still short.
- Titles you will see: *DevOps engineer*, *Cloud engineer*, *Platform engineer*, *Site Reliability Engineer (SRE)*, *Release engineer*.
- It is a good second step for MERN developers. You already know what gets deployed, so you learn *how* it is deployed.
- Service companies (TCS, Infosys, Wipro, Cognizant, Accenture) hire DevOps in large numbers for client projects.

## ✅ Before Stage 1

| Prerequisite | Why it is needed |
|---|---|
| Linux command line | Almost every server and container runs Linux |
| One scripting language (Bash + Python) | Automation starts as a script |
| Git beyond commit and push | You will own the branching model |
| Basic networking (IP, DNS, HTTP) | Most outages are network problems |

If you can already build a MERN app, you meet all of this except maybe Linux. Spend one week on Linux first.

## 🗺️ The Roadmap

### Stage 1 — Linux, networking and Git (4-6 weeks)

**Goal:** debug a misbehaving Linux server without panic.

| Learn | Build |
|---|---|
| Processes, permissions, systemd, logs | A VM running your Node app behind nginx with HTTPS |
| DNS, TCP, ports, firewalls, TLS | A runbook so someone else can rebuild it |
| Bash scripting | |
| Git branching, rebase, tags | |

📚 Book chapters: **Linux & Networking**, **Git & Branching**.

### Stage 2 — Containers (3-4 weeks)

**Goal:** package any app so it runs the same everywhere.

| Learn | Build |
|---|---|
| Dockerfile, layers, caching | A multi-stage Dockerfile for a MERN app under 150 MB |
| Multi-stage builds, small images | A `docker compose` file running app + MongoDB |
| Docker networking and volumes | |
| Registries and image scanning | |

📚 Book chapter: **Docker**.

### Stage 3 — CI/CD (4-5 weeks)

**Goal:** a push to `main` ships to production with no manual steps.

| Learn | Build |
|---|---|
| GitHub Actions / GitLab CI / Jenkins | A pipeline: lint → test → build image → push → deploy |
| Build caching and parallel jobs | Manual approval before production |
| Deployment strategies (rolling, blue/green, canary) | A one-click rollback |
| Secrets in pipelines | |

📚 Book chapter: **CI/CD Pipelines**.

### Stage 4 — Infrastructure as Code and cloud (5-6 weeks)

**Goal:** if it is not in code, it does not exist.

| Learn | Build |
|---|---|
| Terraform: state, modules, plan/apply | A whole environment created from an empty AWS account with one command |
| Ansible basics | The same environment destroyed and recreated |
| AWS core: IAM, VPC, EC2, S3, RDS, ALB | |
| Cost awareness and billing alerts | |

📚 Book chapters: **Terraform & Ansible**, **AWS for DevOps**.

### Stage 5 — Kubernetes (6-8 weeks)

**Goal:** run many containers reliably and debug them under pressure.

| Learn | Build |
|---|---|
| Pods, Deployments, Services, Ingress | A multi-service app on Kubernetes |
| ConfigMaps, Secrets, volumes | Autoscaling that you tested with load |
| Requests/limits, autoscaling | A written failure drill: kill a pod, a node, a dependency |
| Helm, RBAC, NetworkPolicy | |
| Debugging `CrashLoopBackOff`, `Pending`, `ImagePullBackOff` | |

📚 Book chapter: **Kubernetes**.

### Stage 6 — Observability and security (4-5 weeks)

**Goal:** know it is broken before the customer tells you.

| Learn | Build |
|---|---|
| Prometheus, Grafana, alerting | Dashboards and 3 meaningful alerts |
| Centralised logs (ELK / Loki) | A postmortem for an outage you caused on purpose |
| Tracing basics | A pipeline that fails on a vulnerable image |
| Secrets management, image/dependency scanning | |

📚 Book chapters: **Monitoring & Observability**, **DevSecOps & Secrets**.

### Stage 7 — Interview mode (2-3 weeks)

Read **DevOps Rapid-Fire Q&A**, then finish at least **three** of the **5 Practice Projects** and put them on GitHub with a clear README.

## 💻 Code Example — The Smallest Real Pipeline

This is the first thing to build. It runs tests on every push and builds an image when tests pass.

```yaml
# .github/workflows/ci.yml
name: ci
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test-and-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm            # reuse downloaded packages between runs

      - run: npm ci             # exact versions from package-lock.json
      - run: npm test

      - name: Build image
        run: docker build -t myapp:${{ github.sha }} .
```

Why this matters: `npm ci` (not `npm install`) and tagging the image with the commit SHA both give you **repeatable** builds. If something breaks in production you know exactly which commit is running.

## 🧰 Tools on the CV

Linux · Git · Docker · GitHub Actions or Jenkins · Terraform · Ansible · AWS · Kubernetes · Helm · Prometheus + Grafana · one scripting language

## 📁 Portfolio That Gets Replies

- A repo that deploys a real app end to end with one pipeline (Project 1 and 2 in the practice chapter).
- Terraform code that builds your environment from scratch (Project 3).
- One postmortem write-up: what broke, how you found it, what you changed afterwards.
- A README with an architecture diagram for every project.

## 🌍 Real-World Uses

- **Release automation** — a merged pull request reaches users in minutes without anyone logging into a server.
- **Environment parity** — the same container runs on a laptop, in staging and in production.
- **Self-healing** — Kubernetes restarts crashed pods and moves them off a dead node.
- **Cost control** — scheduled shutdown of dev environments and billing alerts.

## 🎯 Likely Interview Questions

1. **What is DevOps?** — A way of working where development and operations share ownership of building, releasing and running software, supported by automation (CI/CD, infrastructure as code, monitoring).
2. **A deploy just broke production. What do you do first?** — Stop the damage: roll back to the last known good version. Investigate after users are safe.
3. **How would you deploy a MERN app?** — Dockerise the frontend and backend, build in CI, push images to a registry, deploy to Kubernetes or ECS, put MongoDB on a managed service, add monitoring and alerts.
4. **What is the difference between CI and CD?** — CI automatically builds and tests every change. CD automatically releases it (to staging, or to production).
5. **Why Terraform instead of clicking in the AWS console?** — Code is reviewable, repeatable and recoverable. Console changes are invisible and cannot be rebuilt reliably.
6. **How do you keep secrets out of git?** — Use a secret manager (AWS Secrets Manager, Vault), inject at runtime, scan commits for leaked keys, and rotate anything that leaked.

---

[← MLOps / AI Platform](07-mlops-engineer.md) | [Index](../README.md) | [Next: DevOps Fundamentals →](../20-devops/01-devops-fundamentals.md)
