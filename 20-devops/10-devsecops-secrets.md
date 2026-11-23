# Chapter 158 — DevSecOps & Secrets Management

## 📖 Definition

**DevSecOps** means security is part of every step of the pipeline, owned by the whole team, instead of a check at the very end. The idea is **shift left**: find problems when they are cheap to fix (in the pull request), not after release.

## 🧠 Explanation

### Security checks in the pipeline

| Check | Full name | Finds | Example tools |
|---|---|---|---|
| **SAST** | Static Application Security Testing | Bugs in your source code (SQL injection patterns) | SonarQube, Semgrep, CodeQL |
| **SCA** | Software Composition Analysis | Vulnerable dependencies | Dependabot, Snyk, `npm audit`, OWASP Dependency-Check |
| **Secret scanning** | | Passwords/keys in code or history | Gitleaks, TruffleHog, GitHub secret scanning |
| **Container scanning** | | CVEs in image packages | Trivy, Grype, ECR scanning |
| **IaC scanning** | | Insecure Terraform/K8s (open S3, privileged pods) | Checkov, tfsec, Kubesec |
| **DAST** | Dynamic Application Security Testing | Problems in the *running* app | OWASP ZAP |
| **Policy as code** | | Rules enforced automatically | OPA/Conftest, Kyverno, Sentinel |

### Secrets management

A **secret** is any credential: password, API key, token, private key, certificate.

**Rules:**
1. Never in git, images, logs, or chat.
2. Store in a secret manager: **AWS Secrets Manager / SSM Parameter Store**, **HashiCorp Vault**, **Azure Key Vault**, **GCP Secret Manager**.
3. Give each app only the secrets it needs (least privilege).
4. **Rotate** regularly, and immediately after any suspected leak.
5. Prefer **short-lived, dynamic credentials** (Vault can create a database user that expires in 1 hour).
6. Prefer **identity over secrets**: an IAM role for the server, OIDC for the pipeline, workload identity for pods. Then there is no key to leak.

**If a secret leaks:** revoke/rotate first, then investigate the blast radius using access logs, then clean git history, and add scanning so it cannot repeat.

### Supply chain security

Attacks now target the things you *depend on*, not just your code.

- **SBOM** (Software Bill of Materials): a list of every component in your software. Tools: Syft, CycloneDX, SPDX. Lets you answer "are we affected?" the day a new vulnerability is announced.
- **Signing:** sign images and artifacts (**Cosign / Sigstore**) and verify the signature before deploy.
- **Provenance & SLSA:** proof of *how and where* an artifact was built. SLSA is a framework with levels of assurance.
- **Pin dependencies** with lock files, and pin CI actions to a commit SHA.
- Use a private mirror/proxy registry and only allow trusted base images.

### Container and Kubernetes hardening

- Minimal base images (alpine, distroless); non-root user; read-only filesystem.
- Drop Linux capabilities, no `privileged: true`.
- Scan images in CI **and** continuously in the registry.
- RBAC least privilege; NetworkPolicy default-deny; encrypted etcd; admission controllers (Kyverno/OPA Gatekeeper) to reject bad manifests.
- Runtime detection: Falco.

### Cloud security basics

- MFA everywhere; no root account use; least-privilege IAM; no long-lived keys.
- Encrypt data **at rest** (KMS) and **in transit** (TLS).
- Private subnets for databases; restrictive security groups; no `0.0.0.0/0` on SSH.
- Turn on audit logs (CloudTrail) and alert on suspicious activity (GuardDuty).

### Zero trust (idea)

"Never trust, always verify." Do not assume something is safe because it is inside the network. Authenticate and authorise every request.

### Compliance

SOC 2, ISO 27001, PCI-DSS, HIPAA, GDPR. For DevOps it means audit logs, access reviews, change approval trails (pull requests), encryption, and evidence collected automatically.

## 💻 Code Example — Security Gates in a Pipeline

```yaml
# .github/workflows/security.yml
name: security
on: [pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      security-events: write
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }          # full history so secret scan sees old commits

      - name: Secret scan
        uses: gitleaks/gitleaks-action@v2

      - name: Dependency audit
        run: npm audit --audit-level=high

      - name: IaC scan
        uses: bridgecrewio/checkov-action@v12
        with: { directory: infra/ }

      - name: Build image
        run: docker build -t app:${{ github.sha }} .

      - name: Image scan
        uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: app:${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: 1                    # block the PR if serious issues exist

      - name: Generate SBOM
        uses: anchore/sbom-action@v0
        with: { image: "app:${{ github.sha }}" }
```

### Reading a secret at runtime (instead of baking it in)

```js
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({ region: "ap-south-1" }); // uses the server's IAM role
const out = await client.send(new GetSecretValueCommand({ SecretId: "prod/api/db" }));
const { username, password } = JSON.parse(out.SecretString);
```

### Kubernetes: a hardened container

```yaml
securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  readOnlyRootFilesystem: true
  allowPrivilegeEscalation: false
  capabilities: { drop: ["ALL"] }
```

### Default-deny NetworkPolicy

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny, namespace: prod }
spec:
  podSelector: {}            # all pods
  policyTypes: [Ingress, Egress]   # allow nothing until you add specific allow rules
```

## 🌍 Real-World Use

- **Log4Shell-style event:** with an SBOM per image, a company finds every affected service in minutes instead of days.
- **Leaked key in a public repo:** bots find it within minutes. Teams with secret scanning and short-lived credentials limit the damage.
- **Audit:** an auditor asks "who approved this production change?" The answer is the pull request, the approval and the pipeline log.

## 🎯 Likely Interview Questions

1. **What is DevSecOps?** — Making security a shared, automated part of the whole delivery pipeline rather than a final gate.
2. **SAST vs DAST vs SCA?** — SAST scans source code. DAST attacks the running app. SCA checks third-party dependencies for known vulnerabilities.
3. **Where do you keep secrets?** — In a secret manager (Vault, AWS Secrets Manager), injected at runtime, with rotation and least-privilege access. Never in git or images.
4. **A developer pushed an AWS key to GitHub. What do you do?** — Deactivate and rotate the key immediately, check CloudTrail for misuse, remove it from history, notify the team, and add secret scanning and pre-commit hooks.
5. **What is an SBOM and why does it matter?** — An inventory of everything inside a build. It lets you quickly find where a newly disclosed vulnerable library is used.
6. **How do you secure a Docker image?** — Minimal trusted base, non-root user, no secrets, scanned in CI, signed, pinned versions, and regularly rebuilt.
7. **How do you secure a Kubernetes cluster?** — RBAC, NetworkPolicy, Pod Security Standards, secret encryption, image policies, private API endpoint, audit logs, and runtime monitoring.
8. **What is least privilege?** — Give each user or service only the permissions needed for its job, and no more.
9. **How do you secure a CI/CD pipeline itself?** — Short-lived OIDC credentials, protected branches, reviewed pipeline changes, pinned actions, isolated runners, secret masking, and signed artifacts.
10. **What is shift left?** — Move security and testing earlier (developer machine, pull request), where problems cost less to fix.
11. **What is OIDC for CI and why is it better than stored keys?** — The pipeline proves its identity to the cloud and gets temporary credentials. There is no long-lived secret to steal.
12. **What is image signing?** — Cryptographically proving an image came from your pipeline. The cluster verifies the signature and rejects unsigned images.
13. **What is policy as code?** — Writing rules (no public buckets, no root containers) as code that is enforced automatically in pipelines or admission control.
14. **Encryption at rest vs in transit?** — At rest: data stored on disk is encrypted (KMS). In transit: data moving over the network is encrypted (TLS).

---

[← Monitoring & Observability](09-monitoring-observability.md) | [Index](../README.md) | [Next: SRE, Platform Engineering & AIOps →](11-sre-platform-aiops.md)
