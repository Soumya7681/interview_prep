# Chapter 149 — DevOps Fundamentals

## 📖 Definition

**DevOps** is a way of working where the people who *build* software (Dev) and the people who *run* it (Ops) work as one team, using automation to ship small changes often, safely.

Before DevOps: developers "threw code over the wall" to an ops team. Releases were rare, scary, and manual. When something broke, each side blamed the other.

With DevOps: one team owns the code *and* how it runs. Releases are small, automatic and reversible.

## 🧠 Explanation

### The DevOps loop

```
Plan → Code → Build → Test → Release → Deploy → Operate → Monitor
  ↑                                                           │
  └─────────────── feedback from production ──────────────────┘
```

Each step is automated as much as possible. What you learn from **Monitor** goes back into **Plan**. That loop is the whole idea.

### The big ideas (in simple words)

| Idea | Plain meaning | Example |
|---|---|---|
| **CI** (Continuous Integration) | Every code change is built and tested automatically | A pull request runs tests before merge |
| **CD** (Continuous Delivery) | Every passing change is *ready* to release | Build produces a deployable image |
| **Continuous Deployment** | Every passing change is released automatically, no human click | Merge to `main` → live in 10 minutes |
| **IaC** (Infrastructure as Code) | Servers and networks are defined in files, not clicked | Terraform file creates a VPC |
| **Monitoring** | You watch the system and get alerted | Alert when error rate > 2% |
| **Shift left** | Find problems early (tests, security scans in the PR) | Vulnerability scan before merge |

### Delivery vs Deployment (a favourite question)

- **Continuous Delivery:** the code is always releasable, but a human presses the final button.
- **Continuous Deployment:** no button. If tests pass, it goes live.

### DORA metrics: how teams measure DevOps

| Metric | Question it answers |
|---|---|
| Deployment frequency | How often do we ship? |
| Lead time for changes | How long from commit to production? |
| Change failure rate | What % of deploys cause a problem? |
| Time to restore service | How fast do we recover? |

Good teams ship often **and** fail rarely. Speed and safety go up together, not against each other.

### DevOps vs SRE vs Platform Engineering

| Role | One-line focus |
|---|---|
| **DevOps** | Automate delivery and share ownership between dev and ops |
| **SRE** | Keep services reliable using software engineering, SLOs and error budgets |
| **Platform engineer** | Build an internal "paved road" so developers can self-serve infrastructure |

They overlap a lot. In many companies the titles are used loosely.

### Environments

```
Developer laptop → Dev → Staging (looks like prod) → Production
```

Rule: **staging should match production as closely as possible**, otherwise "it worked in staging" means nothing.

### Deployment strategies

| Strategy | How it works | Good for | Risk |
|---|---|---|---|
| **Recreate** | Stop old, start new | Dev environments | Downtime |
| **Rolling** | Replace instances a few at a time | Default for most apps | Two versions run briefly |
| **Blue/Green** | Two full environments; switch traffic at once | Instant rollback | Double the cost during switch |
| **Canary** | Send 5% of traffic to new version, then grow | Risky changes | Needs good monitoring |

**Feature flags** are a different tool: you deploy the code turned *off*, then enable it for users later. Deploying and releasing become separate decisions.

## 💻 Code Example — A "Hello DevOps" Flow

A tiny Node app and the exact steps a DevOps engineer automates around it.

```js
// server.js
const http = require("http");

http
  .createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200);
      return res.end("ok");           // used by load balancers & Kubernetes probes
    }
    res.end("Hello from version " + (process.env.APP_VERSION || "dev"));
  })
  .listen(3000);
```

```bash
# What the pipeline does for every commit
npm ci                                   # 1. install exact dependencies
npm test                                 # 2. test
docker build -t myapp:$GIT_SHA .         # 3. package
docker push registry.example.com/myapp:$GIT_SHA   # 4. store
kubectl set image deploy/myapp app=registry.example.com/myapp:$GIT_SHA  # 5. deploy
kubectl rollout status deploy/myapp      # 6. verify
# If step 6 fails →  kubectl rollout undo deploy/myapp   (7. rollback)
```

Notice the `/health` endpoint. Without it, automation cannot tell whether a new version actually started correctly.

## 🌍 Real-World Use

- **Netflix / Amazon** deploy thousands of times a day because each change is small and automatically tested.
- **A bank** may use continuous *delivery* (human approval) because of compliance, but the pipeline is still fully automated up to that button.
- **A startup** with 3 developers uses GitHub Actions + one cloud server to get most of the benefit at tiny cost.

## 🎯 Likely Interview Questions

1. **What is DevOps, in your own words?** — Dev and Ops sharing ownership and using automation to deliver software quickly and safely. It is a culture first, tools second.
2. **Difference between Continuous Delivery and Continuous Deployment?** — Delivery: always ready to release, human approves. Deployment: automatic release when checks pass.
3. **What is Infrastructure as Code and why use it?** — Defining servers/networks in version-controlled files. Gives repeatability, review, history and fast recovery.
4. **Explain blue/green vs canary.** — Blue/green: two full environments, flip traffic at once, instant rollback. Canary: send a small slice of traffic to the new version first and grow it if healthy.
5. **What are the DORA metrics?** — Deployment frequency, lead time for changes, change failure rate, time to restore service.
6. **What does "shift left" mean?** — Move testing and security checks earlier in the process, such as in the pull request, because bugs are cheaper to fix early.
7. **Is DevOps a role or a culture?** — Both in practice. It started as a culture, and companies then created roles to drive it. A tool alone does not make a team DevOps.
8. **How do you decide between rolling and canary?** — Rolling for routine low-risk changes. Canary when a change is risky or affects many users, and you have monitoring good enough to notice problems on a small slice.

---

[← DevOps Engineer Roadmap](../14-roadmaps/08-devops-engineer.md) | [Index](../README.md) | [Next: Linux & Networking →](02-linux-networking.md)
