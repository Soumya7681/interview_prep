# Chapter 161 — DevOps Rapid-Fire Q&A

## 📖 How to Use This Chapter

Short answers for quick revision, grouped by topic. Aim for **2–4 sentences** when answering aloud. For depth, jump back to the topic chapter. Read each question, answer it out loud, *then* check.

---

## 🧭 Section A: DevOps Basics

**1. What is DevOps?** A culture and set of practices where development and operations share ownership of building, releasing and running software, using automation to deliver quickly and safely.

**2. What are the benefits?** Faster releases, fewer failures, quicker recovery, better teamwork, and consistent environments.

**3. What is the DevOps lifecycle?** Plan, code, build, test, release, deploy, operate, monitor, then feedback into planning.

**4. What is CI?** Merging code often and running automatic build and tests on every change.

**5. What is CD?** Automatically delivering tested builds to environments. *Delivery* ends with a manual approval; *Deployment* is fully automatic.

**6. What is IaC?** Managing infrastructure through version-controlled code instead of manual steps.

**7. What is "shift left"?** Doing testing and security earlier in the process.

**8. What are the DORA metrics?** Deployment frequency, lead time for changes, change failure rate, time to restore service.

**9. What is a microservice?** A small independently deployable service that owns one capability. It brings flexibility but adds operational complexity.

**10. What is a "12-factor app"?** A set of rules for cloud-ready apps: config in environment variables, stateless processes, logs as streams, one codebase, explicit dependencies, and so on.

## 🐧 Section B: Linux & Networking

**11. How do you check what is listening on a port?** `ss -tulpn` or `lsof -i :PORT`.

**12. What does `chmod 600` do?** Only the owner can read and write. Used for private keys.

**13. What is a symlink?** A shortcut file pointing to another path (`ln -s target link`).

**14. What is the difference between hard link and soft link?** A hard link is another name for the same data. A soft link points to a path and breaks if the target is removed.

**15. What are inodes?** Metadata records for files. A disk can show free space but be "full" if it runs out of inodes (`df -i`).

**16. How do you check logs of a service?** `journalctl -u <service> -f`, or files in `/var/log`.

**17. How do you run a process in the background that survives logout?** `nohup cmd &`, `tmux`/`screen`, or best of all a systemd service.

**18. What is `systemd`?** The init system that starts and supervises services (`systemctl start/stop/status/enable`).

**19. Explain DNS record types A, CNAME, MX, TXT.** A: name to IPv4. CNAME: alias to another name. MX: mail servers. TXT: free text (verification, SPF).

**20. What is a reverse proxy?** A server (nginx, HAProxy) in front of apps that forwards requests, terminates TLS, balances load and caches.

**21. What is the difference between L4 and L7 load balancing?** L4 routes by IP and port (TCP/UDP). L7 understands HTTP and can route by path, host or header.

**22. What is a firewall?** A rule set that allows or blocks network traffic.

**23. What is SSH key authentication?** You keep a private key, the server holds your public key, and login proves you own the private key. No password sent.

## 🌿 Section C: Git

**24. Merge vs rebase?** Merge keeps history with a merge commit. Rebase rewrites commits onto a new base for a linear history. Do not rebase shared branches.

**25. Reset vs revert?** Reset moves the branch pointer back (rewrites history). Revert adds a new commit that cancels a previous one (safe for shared branches).

**26. What is `git cherry-pick`?** Apply one specific commit to the current branch.

**27. What is a pull request?** A request to merge a branch, with review and automated checks.

**28. What is trunk-based development?** Small, frequent merges to the main branch with feature flags, which suits continuous deployment.

**29. What is `.gitignore`?** A file listing paths git should not track (secrets, build output, `node_modules`).

**30. How do you recover a deleted branch?** `git reflog` finds the last commit, then `git branch name <sha>`.

## 🐳 Section D: Docker

**31. Image vs container?** Image is the template. Container is a running instance.

**32. What is a multi-stage build?** Using several `FROM` stages so the final image contains only what is needed to run (no compilers or dev tools). It makes images smaller and safer.

**33. `COPY` vs `ADD`?** `COPY` copies files. `ADD` can also extract archives and fetch URLs; prefer `COPY`.

**34. `CMD` vs `ENTRYPOINT`?** `ENTRYPOINT` is the fixed executable. `CMD` provides default arguments.

**35. How do you persist container data?** Volumes or bind mounts.

**36. What is Docker Compose?** A tool to define and run multi-container apps with one YAML file.

**37. What does `docker system prune` do?** Removes stopped containers, unused networks and dangling images.

**38. How do you reduce an image's size?** Small base image, multi-stage build, `.dockerignore`, fewer layers, remove caches.

**39. Why not use the `latest` tag?** It is mutable, so you cannot tell which version is running and rollbacks become unreliable. Use immutable version or SHA tags.

**40. What is a container registry?** A server storing images (Docker Hub, ECR, GHCR, ACR).

## ☸️ Section E: Kubernetes

**41. What is a Pod?** The smallest deployable unit: one or more containers sharing network and storage.

**42. Deployment vs StatefulSet vs DaemonSet?** Deployment: stateless replicas. StatefulSet: stable identity and storage. DaemonSet: one pod per node.

**43. What does a Service do?** Gives pods a stable address and load balances across them.

**44. What is an Ingress?** HTTP/HTTPS routing rules into the cluster, handled by an ingress controller.

**45. ConfigMap vs Secret?** ConfigMap: normal config. Secret: sensitive data (base64-encoded by default, so protect it with encryption and RBAC).

**46. What are the probes?** Liveness (restart if stuck), readiness (send traffic only when ready), startup (allow slow boots).

**47. What does the scheduler do?** Chooses which node a new pod runs on, based on resources, taints and affinity.

**48. What is `etcd`?** The key-value database that stores all cluster state.

**49. How do you do a rollback?** `kubectl rollout undo deployment/<name>` or `helm rollback`.

**50. What is HPA?** Horizontal Pod Autoscaler: changes the pod count based on metrics.

**51. What are namespaces?** Logical partitions of a cluster for teams or environments, with separate quotas and RBAC.

**52. Taints and tolerations?** A taint repels pods from a node. A toleration lets a pod ignore the taint.

**53. What is a CRD?** Custom Resource Definition: extends Kubernetes with your own object types (used by operators such as Argo CD or cert-manager).

**54. What is an Operator?** A controller that encodes operational knowledge for an app (backups, upgrades) using CRDs.

**55. What is `kubectl drain`?** Safely evicts pods from a node before maintenance.

**56. How does a Service find its pods?** By matching label selectors to pod labels and keeping an Endpoints list of ready pods.

## 🔁 Section F: CI/CD & GitOps

**57. Name the stages of a pipeline.** Lint, test, build, scan, package, publish, deploy to staging, verify, approve, deploy to production, monitor.

**58. What is an artifact?** The build output you deploy (image, jar, package).

**59. Build once, deploy many: why?** The exact tested artifact gets promoted, so production runs what you tested.

**60. What is a canary release?** Send a small share of traffic to the new version first, and increase if healthy.

**61. What is a feature flag?** A switch that turns code on or off without redeploying, separating deploy from release.

**62. What is GitOps?** Git holds the desired state, and an in-cluster tool (Argo CD/Flux) continuously syncs the cluster to it.

**63. How are credentials handled in pipelines?** Secret store or vault, OIDC short-lived credentials, masked in logs.

**64. What is Jenkins and what is a Jenkinsfile?** A self-hosted automation server. The Jenkinsfile defines the pipeline as code.

**65. What is a self-hosted runner?** A machine you manage that runs CI jobs (for special hardware, private network access or cost).

**66. How do you speed up CI?** Caching, parallel jobs, smaller images, running only affected tests.

## 🏗️ Section G: Terraform, Ansible & Cloud

**67. What is Terraform state?** The mapping of your code to real resources. Store it remotely with locking and encryption.

**68. `terraform plan` vs `apply`?** Preview vs execute.

**69. What is a Terraform module?** A reusable group of resources with inputs and outputs.

**70. What is drift?** Reality differing from code, usually because of manual changes.

**71. Ansible vs Terraform?** Ansible configures software on servers. Terraform provisions infrastructure.

**72. What is idempotency?** Running something repeatedly produces the same result with no extra effects.

**73. What is an AMI?** Amazon Machine Image: a template used to launch EC2 instances.

**74. IAM role vs user?** User: long-term credentials for a person or app. Role: temporary credentials assumed by a service or person.

**75. What is an Auto Scaling Group?** A group of instances that grows and shrinks based on demand and replaces unhealthy ones.

**76. S3 storage classes?** Standard, Infrequent Access, Glacier tiers. Move old data down with lifecycle rules.

**77. What is a VPC?** Your own isolated virtual network in the cloud.

**78. What is serverless?** You deploy functions and the provider manages servers and scaling. You pay per use (Lambda).

**79. What is a Multi-AZ deployment?** Resources spread over several data centres in one region so that one failure does not cause an outage.

## 📊 Section H: Monitoring & SRE

**80. What are logs, metrics and traces?** Event records, numeric time series, and request journeys across services.

**81. Golden signals?** Latency, traffic, errors, saturation.

**82. SLI vs SLO vs SLA?** Measurement, internal target, customer contract.

**83. What is an error budget?** 100% minus the SLO; the allowed failure that guides release speed.

**84. What is Prometheus?** A metrics system that scrapes endpoints, stores time series, and evaluates alert rules.

**85. What is Grafana?** A dashboard tool that visualises data from Prometheus, Loki, and others.

**86. What is a blameless postmortem?** An incident review that focuses on system causes and improvements, not blaming people.

**87. MTTR?** Mean time to recover or restore.

**88. What is alert fatigue?** Too many low-value alerts cause people to ignore important ones.

## 🔐 Section I: Security

**89. What is DevSecOps?** Integrating security checks and ownership across the whole pipeline.

**90. What is SBOM?** A list of all components in a software build.

**91. What is least privilege?** Only the permissions needed, nothing more.

**92. How do you stop secrets leaking?** Secret manager, `.gitignore`, secret scanning, pre-commit hooks, rotation.

**93. What is a vulnerability scan?** Automated check of code, dependencies or images against known CVEs.

**94. What is a WAF?** Web Application Firewall: filters malicious HTTP traffic (SQL injection, XSS).

**95. What is TLS?** Encryption for data in transit between client and server, using certificates.

## 🧩 Section J: Mixed Practical

**96. How would you deploy a MERN app?** Containerise both parts, build in CI, scan and push to a registry, deploy to ECS or Kubernetes, use managed MongoDB, put a load balancer and CDN in front, add monitoring and secret management.

**97. How do you handle environment-specific config?** Environment variables, ConfigMaps, Helm values per environment, and a secret manager. Never hardcode.

**98. How do you manage multiple environments?** Same artifact and same IaC modules with different variables, separate accounts or namespaces, and promotion from dev to staging to production.

**99. How do you ensure zero-downtime deploys?** Rolling or blue/green, readiness probes, graceful shutdown handling (SIGTERM), backwards-compatible database changes.

**100. What is the single most valuable DevOps habit?** Automate the thing you did manually twice, and write down what you learned from every incident.

---

## 🎤 Questions to Ask the Interviewer

1. "How does a change get from a pull request to production here? How long does it take?"
2. "What does on-call look like, and how often are people paged?"
3. "How do you handle incidents and postmortems?"
4. "What is the biggest reliability or tooling problem the team wants to fix this year?"
5. "How are infrastructure and pipeline changes reviewed?"

---

[← Scenario & Troubleshooting](12-scenario-troubleshooting.md) | [Index](../README.md) | [Next: 5 Practice Projects →](14-practice-projects.md)
