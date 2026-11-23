# Chapter 160 — Scenario & Troubleshooting Questions

## 📖 How to Use This Chapter

Interviewers in 2026 care less about tool definitions and more about **how you think under pressure**. Every answer below follows the same pattern, so practise it out loud:

> **1. Stay calm and limit damage → 2. Gather evidence → 3. Form a hypothesis → 4. Fix or mitigate → 5. Verify → 6. Prevent a repeat.**

Always say *what command or dashboard* you would look at. "I'd check the logs" is weak. "I'd run `kubectl logs --previous` to see why the last container exited" is strong.

---

### 1. A deployment just broke production. What do you do?

**Mitigate first, investigate later.** Roll back to the last good version (`kubectl rollout undo deploy/api` or revert in git). Confirm error rate and latency return to normal. Tell stakeholders. Then find the root cause in the diff and logs, write a postmortem, and add a test or gate so it cannot reach production again.

### 2. A pod is in `CrashLoopBackOff`.

1. `kubectl describe pod <pod>`: see events, exit code, last state.
2. `kubectl logs <pod> --previous`: the crash message of the *previous* run.
3. Common causes: missing env var or secret, wrong DB URL, app error on start, bad command, a liveness probe killing a slow starter, OOM (exit 137).
4. Fix the config or code, or raise the memory limit or add a startup probe. Redeploy.

Do **not** just delete the pod. It comes back and fails the same way.

### 3. A pod is stuck in `Pending`.

`kubectl describe pod` → Events. Usually: no node has enough CPU/memory for the **requests**, a taint with no toleration, a node selector that matches nothing, or a PVC that cannot bind. Fix: lower requests, add nodes, add a toleration, fix the storage class.

### 4. `ImagePullBackOff`.

Wrong image name or tag, image not pushed yet, or a private registry without `imagePullSecrets`. Check with `kubectl describe pod`, then try `docker pull` with the exact name.

### 5. The pod is `Running` but users get 503 errors.

Check `kubectl get endpoints <service>`. If empty: the Service's label selector does not match the pods, or the readiness probe is failing. Compare `kubectl get svc -o yaml` selector with `kubectl get pods --show-labels`. Then check the Ingress rules and backend port.

### 6. The website is down. Where do you start?

Walk the path: DNS (`dig`) → CDN/load balancer health → target health checks → app logs → database/dependencies → recent deploys or config changes. Check the status dashboard and **what changed recently** (deploy, config, certificate, traffic spike). Most outages follow a change.

### 7. The server's disk is 100% full.

`df -h` to find the volume, `du -xh / --max-depth=2 | sort -h | tail` to find the big folders. Usual culprits: logs, Docker images/volumes (`docker system prune`), old backups, core dumps. Free space safely (truncate a log, do not `rm` a file a process still has open, since space is not freed until the process closes it; check with `lsof +L1`). Then add log rotation and a disk alert at 80%.

### 8. CPU is at 100% on a server.

`top`/`htop` to find the process. If it is your app: look at recent deploys, a loop or runaway query, or a traffic spike (check the load balancer). Capture a profile or thread dump before restarting. Mitigate by scaling out or rolling back, and find the root cause afterward.

### 9. Memory keeps growing until the app is killed.

Likely a **memory leak**. Check `kubectl describe pod` for `OOMKilled` (137). Watch the memory graph for a sawtooth pattern (grows, killed, restarts). Take a heap snapshot, find the leak (unbounded cache, listeners, global arrays). Short-term: raise the limit and restart on a schedule. Long-term: fix the leak.

### 10. The pipeline is red and the team is blocked.

Read the failing stage's log. Is it a code failure, a flaky test, an infrastructure problem (runner, registry, network), or an expired credential? If flaky, re-run once to confirm, then quarantine and open a ticket. If infrastructure, fix or switch runners. Communicate in the team channel so nobody works blind.

### 11. `terraform apply` shows it will destroy the production database.

**Stop. Do not approve.** Read the plan: why is it replacing the resource? Common cause: changing an immutable argument, a renamed resource, or `count` index shift. Fix with `moved` blocks, `terraform state mv`, or correct the config. Protect critical resources with `lifecycle { prevent_destroy = true }` and take a snapshot before any risky apply.

### 12. Someone changed a production setting by hand in the console.

That is **drift**. Run `terraform plan` to see it. Decide: if the change was needed, put it in code. If not, apply to revert. Then remove console write access for most people and alert on manual changes (CloudTrail), so it does not recur.

### 13. A secret was committed to a public repo.

Revoke and rotate it **immediately**; assume it is already compromised. Check access logs for misuse. Remove it from git history and tell the team. Add secret scanning in CI and a pre-commit hook.

### 14. The database is slow.

Check CPU, connections, slow query log, locks, missing indexes, and recent schema/query changes. Use `EXPLAIN`. Short-term: kill the bad query, add an index, or scale up. Long-term: connection pooling, caching, read replicas, query review.

### 15. Latency went up after a release.

Compare p95/p99 before and after on the dashboard. Look at traces to see which service or query got slower. Check resource saturation and any new dependency calls. If unclear and users are hurt: roll back, then investigate with a canary or in staging.

### 16. SSL certificate expired and the site shows a warning.

Renew it right away (ACME/Let's Encrypt, ACM, or the CA). Reload the web server or load balancer. Prevent it: automate renewal (cert-manager, ACM auto-renew), and alert 30, 14 and 7 days before expiry.

### 17. A node in the cluster became `NotReady`.

`kubectl describe node` for conditions (memory/disk pressure, kubelet stopped). SSH or use the cloud console to check kubelet, disk and network. Pods get rescheduled after a timeout. Cordon and drain the node if it needs repair, or replace it (cloud autoscaling group will recreate it).

### 18. Traffic is 10× normal in minutes (a spike or attack).

Check whether it is legitimate (marketing launch) or malicious. Scale out (HPA, Auto Scaling), enable CDN caching, add rate limiting and WAF rules, and shed non-essential load. Keep the database protected (pooling, replicas). Communicate status.

### 19. You must deploy a risky change on a Friday.

Do not, unless it is an emergency. If it must go: feature flag (off by default), canary release, an automated rollback, someone watching dashboards, and agreed communication. Better answer: make deployments safe enough that the day does not matter, but still avoid unnecessary risk when few people are available.

### 20. Two services cannot talk to each other in Kubernetes.

Test from inside a pod: `kubectl exec -it pod -- curl http://svc-name.namespace:port`. Check DNS resolution, the Service and its endpoints, ports (`port` vs `targetPort`), NetworkPolicy blocking traffic, and whether the target pod is actually ready.

### 21. A cron job silently stopped running.

Check the job's last run and logs, the schedule syntax and time zone, whether it was suspended, and whether the previous run is still holding a lock. Add alerts on "job did not succeed within expected time", because silent failure is the real bug.

### 22. Your Docker build is slow (10 minutes).

Reorder the Dockerfile so dependencies install before copying source, use layer caching in CI, a `.dockerignore`, multi-stage builds, BuildKit cache mounts, and a smaller base image.

### 23. How do you do a zero-downtime release with a database column rename?

Expand/contract: add the new column, write to both, backfill, switch reads, then drop the old column in a later release. Never rename in a single step while old code is still running.

### 24. The on-call phone rings at 3 AM with an alert you do not understand.

Acknowledge, check the dashboard and the **runbook** linked in the alert, assess user impact, mitigate, and escalate if needed. Afterwards, improve the alert and runbook so the next person has a clearer path.

### 25. How would you migrate an app from a single server to Kubernetes with no downtime?

Containerise and test locally, deploy to the cluster alongside the old server, move config and secrets, run both in parallel, shift a small share of traffic (weighted DNS or load balancer), watch metrics, increase gradually, keep the old server for rollback, then decommission.

---

[← SRE, Platform Engineering & AIOps](11-sre-platform-aiops.md) | [Index](../README.md) | [Next: DevOps Rapid-Fire Q&A →](13-devops-rapid-fire-qa.md)
