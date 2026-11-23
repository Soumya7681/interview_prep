# Chapter 153 — Kubernetes

## 📖 Definition

**Kubernetes (K8s)** runs and manages many containers across many machines. You tell it the **desired state** ("I want 3 copies of this app, always"), and it keeps making reality match. If a container crashes or a machine dies, Kubernetes starts a replacement.

Simple picture: Docker runs *one* container. Kubernetes is the manager that runs *hundreds* of them, restarts the broken ones, and spreads traffic.

## 🧠 Explanation

### Architecture

```
Control plane (the brain)                 Worker nodes (the muscle)
┌──────────────────────────┐             ┌─────────────────────────┐
│ API server  ← kubectl    │             │ kubelet (talks to API)  │
│ etcd        (all state)  │   ───────►  │ container runtime       │
│ scheduler   (pick node)  │             │ kube-proxy (networking) │
│ controller manager       │             │ [Pod] [Pod] [Pod]       │
└──────────────────────────┘             └─────────────────────────┘
```

- **API server:** the front door. Everything (kubectl, other components) talks to it.
- **etcd:** database storing the whole cluster state.
- **Scheduler:** decides *which node* a new pod runs on.
- **Controller manager:** runs the loops that compare desired vs actual state and fix differences. This is the **reconciliation loop**.
- **kubelet:** agent on each node that starts and watches the containers.

### Objects you must know

| Object | Plain meaning |
|---|---|
| **Pod** | Smallest unit. One or more containers sharing network and storage. Short-lived. |
| **ReplicaSet** | Keeps N identical pods running |
| **Deployment** | Manages ReplicaSets; gives rolling updates and rollback. Use this for stateless apps |
| **StatefulSet** | For apps needing stable names and storage (databases) |
| **DaemonSet** | One pod on every node (log collectors, monitoring agents) |
| **Job / CronJob** | Run-to-completion tasks / scheduled tasks |
| **Service** | Stable address and load balancing for a set of pods |
| **Ingress** | HTTP routing from outside (host and path rules) |
| **ConfigMap / Secret** | Configuration / sensitive configuration |
| **PersistentVolume (PV) / Claim (PVC)** | Storage and the request for it |
| **Namespace** | Virtual folder to separate teams or environments |

### Service types

| Type | Reachable from | Use |
|---|---|---|
| `ClusterIP` (default) | Inside the cluster | Internal services |
| `NodePort` | Node IP + port | Testing |
| `LoadBalancer` | Internet via cloud load balancer | Public service |

### Probes (health checks), a favourite topic

| Probe | Question it asks | If it fails |
|---|---|---|
| **Liveness** | Is the app stuck? | Container is restarted |
| **Readiness** | Can it take traffic now? | Removed from the Service (no restart) |
| **Startup** | Has a slow app finished booting? | Holds back liveness checks until done |

Wrong probes cause many outages. A liveness probe that is too strict makes healthy-but-slow apps restart forever.

### Requests and limits

- **Request:** what the scheduler *reserves* for the pod. Used to choose a node.
- **Limit:** the maximum it may use.
- Over the **memory limit** → container is killed (**OOMKilled**, exit code 137).
- Over the **CPU limit** → throttled (slowed down), not killed.

QoS classes: **Guaranteed** (requests = limits), **Burstable**, **BestEffort** (no values; first to be evicted).

### Autoscaling

- **HPA** (Horizontal Pod Autoscaler): add or remove pod copies based on CPU/memory/custom metrics.
- **VPA:** adjust requests/limits of pods.
- **Cluster Autoscaler / Karpenter:** add or remove nodes.

### Config and secrets

- ConfigMap: plain config. Secret: base64-encoded (**not encrypted by default!**). Enable encryption at rest and RBAC, or use an external store (External Secrets, Vault, cloud secret managers).

### Security basics

- **RBAC:** who can do what (Role/ClusterRole + RoleBinding).
- **NetworkPolicy:** by default all pods can talk to all pods. Add a default-deny rule and allow only what is needed.
- Run as non-root, read-only root filesystem, no privileged containers.

### Helm

Helm is a package manager for Kubernetes. A **chart** is a templated bundle of manifests, and **values.yaml** holds the differences per environment. `helm upgrade --install`, `helm rollback`.

## 💻 Code Example — Deployment + Service

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0        # never go below 3 healthy pods
      maxSurge: 1              # add 1 extra pod during update
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.4.2   # never use :latest
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef: { name: api-config }
            - secretRef: { name: api-secrets }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits:   { cpu: 500m, memory: 256Mi }
          readinessProbe:
            httpGet: { path: /health, port: 3000 }
            initialDelaySeconds: 5
          livenessProbe:
            httpGet: { path: /health, port: 3000 }
            initialDelaySeconds: 15
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 80
      targetPort: 3000
```

```yaml
# Autoscale between 3 and 10 pods at 70% CPU
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }
```

### Commands

```bash
kubectl apply -f deploy.yaml
kubectl get pods -o wide
kubectl describe pod <pod>            # events at the bottom explain most problems
kubectl logs <pod> --previous         # logs of the crashed container
kubectl exec -it <pod> -- sh
kubectl rollout status deploy/api
kubectl rollout undo deploy/api       # rollback
kubectl scale deploy/api --replicas=5
kubectl top pods                      # needs metrics-server
kubectl get events --sort-by=.lastTimestamp
kubectl port-forward svc/api 8080:80  # test without ingress
```

## 🔧 Debugging Cheat Sheet

| Symptom | Usual causes | First command |
|---|---|---|
| `Pending` | No node has enough CPU/memory; taints; unbound PVC | `kubectl describe pod` (look at Events) |
| `ImagePullBackOff` | Wrong image name/tag, private registry without credentials | `kubectl describe pod` |
| `CrashLoopBackOff` | App exits on start: bad config, missing env/secret, failed DB connection, bad probe | `kubectl logs --previous` |
| `OOMKilled` (137) | Memory limit too low or memory leak | `kubectl describe pod` → Last State |
| `Running` but no traffic | Failing readiness probe; Service selector does not match pod labels | `kubectl get endpoints svc/api` |
| `CreateContainerConfigError` | Missing ConfigMap or Secret | `kubectl describe pod` |
| `Evicted` | Node ran out of memory or disk | `kubectl describe node` |

Tip: an empty `endpoints` list means the Service is selecting zero pods. That is almost always a label mismatch or a failing readiness probe.

## 🌍 Real-World Use

- **Zero-downtime release:** rolling update with `maxUnavailable: 0` and a readiness probe, so users never hit a half-started pod.
- **Traffic spike:** HPA adds pods and the cluster autoscaler adds nodes. Both scale back afterward to save cost.
- **Node failure:** Kubernetes reschedules its pods elsewhere automatically.
- **Managed clusters:** most teams use EKS, AKS or GKE so the control plane is managed for them.

## 🎯 Likely Interview Questions

1. **What is Kubernetes and why use it?** — A container orchestrator. It automates deployment, scaling, self-healing and rolling updates across many machines.
2. **Pod vs Deployment?** — A pod is one running unit that can die and not return. A Deployment keeps the desired number of pods running and handles updates and rollbacks.
3. **Explain the control plane components.** — API server (front door), etcd (state store), scheduler (picks node), controller manager (reconciliation loops). Nodes run kubelet, kube-proxy and a container runtime.
4. **A pod is in `CrashLoopBackOff`. Walk me through it.** — `kubectl describe pod` for events and exit code, `kubectl logs --previous` for the crash reason, then check config/env/secrets, dependencies (DB reachable?), memory limits (exit 137), and probes. Fix the cause and redeploy. Do not just delete the pod.
5. **Liveness vs readiness vs startup probe?** — Liveness restarts a stuck container. Readiness removes it from traffic until ready. Startup protects slow-starting apps from early liveness kills.
6. **Requests vs limits?** — Request is what the scheduler reserves. Limit is the cap. Exceeding memory limit kills the pod, exceeding CPU limit throttles it.
7. **ClusterIP vs NodePort vs LoadBalancer vs Ingress?** — ClusterIP: internal only. NodePort: opens a port on every node. LoadBalancer: cloud load balancer per service. Ingress: one entry point with host/path routing for many services.
8. **How does a rolling update work and how do you roll back?** — New ReplicaSet is scaled up while the old one is scaled down within `maxSurge`/`maxUnavailable`. Roll back with `kubectl rollout undo`.
9. **Deployment vs StatefulSet?** — Deployment for stateless pods that are interchangeable. StatefulSet gives stable identity and storage for databases and similar.
10. **How do you secure a cluster?** — RBAC with least privilege, NetworkPolicy default-deny, non-root containers, Pod Security Standards, encrypted secrets, image scanning, and restricted API access.
11. **Are Kubernetes Secrets secure?** — Only base64-encoded by default. Enable encryption at rest, restrict RBAC, or use an external secret manager.
12. **How does HPA work?** — It reads metrics (CPU or custom) and adjusts replica count between min and max to hit the target.
13. **What is a DaemonSet?** — Runs one pod on every (or selected) node, for example a log agent.
14. **What are taints and tolerations?** — A taint on a node repels pods. Only pods with a matching toleration can be scheduled there.
15. **Helm vs Kustomize?** — Helm uses templates and values and has release management. Kustomize patches plain YAML with overlays, with no templating language.
16. **How do pods communicate across nodes?** — Every pod gets its own IP, and the CNI plugin (Calico, Cilium, etc.) provides the network so any pod can reach any other.

---

[← Docker](04-docker.md) | [Index](../README.md) | [Next: CI/CD Pipelines →](06-cicd-pipelines.md)
