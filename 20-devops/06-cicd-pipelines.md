# Chapter 154 — CI/CD Pipelines & GitOps

## 📖 Definition

A **CI/CD pipeline** is an automatic assembly line for code. Every change goes through the same steps (build, test, scan, package, deploy) without a human doing each one.

- **CI** = merge small changes often, and build and test every one automatically.
- **CD** = automatically deliver the tested build to staging and/or production.

## 🧠 Explanation

### Stages of a good pipeline

```
Commit → Lint → Unit tests → Build → Security scan → Package (image) → Push to registry
      → Deploy to staging → Smoke / integration tests → Approval → Deploy to production → Verify → (Rollback if bad)
```

Rules of thumb:
- **Fail fast:** cheap checks (lint, unit tests) first.
- **Build once, deploy many:** build the image one time, and promote the *same* image through environments. Do not rebuild for production.
- **Tag with the commit SHA,** never only `latest`.
- Keep the pipeline **under ~10 minutes**. A slow pipeline is one people skip.

### Tools

| Tool | Notes |
|---|---|
| **GitHub Actions** | YAML in `.github/workflows`; huge marketplace; easy start |
| **GitLab CI** | `.gitlab-ci.yml`; CI, registry and security built into one platform |
| **Jenkins** | Self-hosted, plugin-rich, `Jenkinsfile`; still very common in enterprises and service companies |
| **Argo CD / Flux** | GitOps: sync Kubernetes from a git repo |
| **CircleCI, Azure DevOps, AWS CodePipeline** | Seen at other companies |

### Jenkins vocabulary

- **Controller (master)** schedules jobs. **Agents** run them.
- **Declarative pipeline** (`pipeline { stages {...} }`) is preferred over the older scripted style.
- Store credentials in the **Jenkins credentials store**, never in the Jenkinsfile.

### Artifacts and registries

The **artifact** is the thing you deploy: a Docker image, a `.jar`, an npm package. Keep it in a registry (ECR, GHCR, Nexus, Artifactory) with a versioned tag.

### Deployment strategies in a pipeline

| Strategy | Rollback | Notes |
|---|---|---|
| Rolling | Redeploy previous version | Default in Kubernetes |
| Blue/Green | Switch traffic back | Instant, costs double |
| Canary | Shift traffic back to 0% | Needs metrics to auto-judge |

### Database changes: the hard part

Never make a change that breaks the *old* code while it is still running. Use **expand → migrate → contract**:
1. Add the new column (old code ignores it).
2. Deploy code that writes both.
3. Backfill, then switch reads.
4. Remove the old column in a later release.

### GitOps

**GitOps** = git is the single source of truth for what runs in the cluster. A tool (**Argo CD**, **Flux**) inside the cluster *pulls* the repo and makes the cluster match it.

```
Dev merges PR → CI builds image → CI updates image tag in the config repo
                                       ↓
                       Argo CD notices change → syncs cluster → app updated
```

Benefits: every change is a reviewed pull request, history is the audit log, rollback is `git revert`, drift is detected and corrected (**self-healing**), and CI does not need cluster credentials (pull model, safer than push).

### Pipeline security

- Use **OIDC** to get short-lived cloud credentials instead of storing long-lived keys.
- Scan: code (SAST), dependencies (SCA), secrets, container images, IaC.
- Pin third-party actions to a commit SHA.
- Limit who can approve production deploys; protect the `main` branch.

### Speeding up pipelines

Cache dependencies and Docker layers, run independent jobs in **parallel**, use a **matrix** for several versions, run only what changed in a monorepo, and quarantine **flaky tests** (a test that sometimes fails for no reason erodes trust).

## 💻 Code Example — GitHub Actions: Test → Build → Push → Deploy

```yaml
name: ci-cd
on:
  push:
    branches: [main]

permissions:
  id-token: write      # OIDC to cloud, no stored keys
  contents: read

env:
  IMAGE: ghcr.io/${{ github.repository }}/api

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ${{ env.IMAGE }}:${{ github.sha }}
      - name: Scan image
        uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: ${{ env.IMAGE }}:${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: 1          # fail the pipeline on serious findings

  deploy-prod:
    needs: build
    runs-on: ubuntu-latest
    environment: production      # requires manual approval (set in repo settings)
    steps:
      - uses: actions/checkout@v4
      - name: Deploy
        run: |
          kubectl set image deploy/api api=${{ env.IMAGE }}:${{ github.sha }}
          kubectl rollout status deploy/api --timeout=120s
      - name: Roll back on failure
        if: failure()
        run: kubectl rollout undo deploy/api
```

### Jenkinsfile (declarative)

```groovy
pipeline {
  agent any
  environment { IMAGE = "myrepo/api:${env.GIT_COMMIT}" }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Test')    { steps { sh 'npm test' } }
    stage('Build')   { steps { sh 'docker build -t $IMAGE .' } }
    stage('Push')    {
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub',
                         usernameVariable: 'U', passwordVariable: 'P')]) {
          sh 'echo $P | docker login -u $U --password-stdin && docker push $IMAGE'
        }
      }
    }
    stage('Deploy')  {
      when { branch 'main' }
      steps { input 'Deploy to production?'; sh 'kubectl set image deploy/api api=$IMAGE' }
    }
  }
  post { failure { echo 'Build failed - notify team' } }
}
```

## 🌍 Real-World Use

- **Microservices:** each service has its own pipeline, and only the changed services are built and deployed.
- **Pull request previews:** each PR gets a temporary environment, deleted when merged.
- **Release by tag:** pushing `v2.1.0` triggers the production pipeline and creates release notes.
- **Compliance:** manual approval plus an audit log in regulated industries.

## 🎯 Likely Interview Questions

1. **Design a CI/CD pipeline for a microservices app.** — Per-service pipelines triggered by path changes: lint, test, build image tagged with commit SHA, scan, push to registry, deploy to staging, run smoke tests, approve, progressive rollout to production, monitor, auto-rollback. Shared pipeline templates keep services consistent.
2. **CI vs CD vs Continuous Deployment?** — CI builds/tests every change. Continuous Delivery keeps it releasable with a manual go. Continuous Deployment releases automatically.
3. **How do you do a rollback?** — Redeploy the previous immutable image tag (`kubectl rollout undo`, `helm rollback`, or git revert in GitOps). This works because every build is versioned and kept.
4. **How do you handle secrets in a pipeline?** — Store them in the CI secret store or a vault, inject them at runtime, mask them in logs, use OIDC for cloud access, and never hardcode them.
5. **A pipeline suddenly takes 40 minutes. What do you do?** — Look at per-stage timings, add dependency/layer caching, parallelise independent jobs, run only affected tests, use faster runners, and check for a network or registry slowdown.
6. **What is GitOps and how is it different from CI/CD push deploys?** — The cluster pulls its desired state from git (Argo CD/Flux). CI never needs cluster credentials, git is the audit trail, and drift gets corrected.
7. **How do you deploy a database change with zero downtime?** — Backwards-compatible migrations in steps (expand/migrate/contract) so old and new code both work during rollout.
8. **What is a flaky test and how do you handle it?** — A test that passes and fails randomly. Quarantine it, fix the root cause (timing, shared state, external dependency), and track flakiness so it does not hide real failures.
9. **Jenkins vs GitHub Actions?** — Jenkins: self-hosted, highly customisable, needs maintenance. Actions: hosted, integrated with GitHub, less to maintain. Choice depends on where the code lives and company constraints.
10. **How do you make sure only tested code reaches production?** — Branch protection, required checks, build once and promote the same artifact, and an approval gate for production.
11. **Blue/green vs canary: when each?** — Blue/green for fast and simple switch with instant rollback when you can afford duplicate capacity. Canary for risky changes where you want real-traffic evidence before going wider.
12. **What is the pipeline-as-code benefit?** — The pipeline is versioned, reviewed and reproducible, like application code.

---

[← Kubernetes](05-kubernetes.md) | [Index](../README.md) | [Next: Terraform & Ansible →](07-terraform-ansible.md)
