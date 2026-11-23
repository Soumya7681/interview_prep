# Chapter 156 — AWS & Cloud for DevOps

## 📖 Definition

**Cloud** means renting computing (servers, storage, databases, networks) over the internet and paying for what you use. **AWS** is the biggest provider; **Azure** and **Google Cloud (GCP)** are the other two. Learn **one** deeply (AWS is the safest first choice), and the others become a translation exercise.

## 🧠 Explanation

### Core services (and the equivalent on Azure / GCP)

| Need | AWS | Azure | GCP |
|---|---|---|---|
| Virtual servers | EC2 | Virtual Machines | Compute Engine |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Managed SQL DB | RDS / Aurora | Azure SQL | Cloud SQL |
| NoSQL | DynamoDB | Cosmos DB | Firestore / Bigtable |
| Private network | VPC | VNet | VPC |
| Identity & access | IAM | Entra ID + RBAC | IAM |
| Load balancer | ALB / NLB | Application Gateway / LB | Cloud Load Balancing |
| Kubernetes | EKS | AKS | GKE |
| Serverless functions | Lambda | Functions | Cloud Functions |
| Container service | ECS / Fargate | Container Apps | Cloud Run |
| Monitoring | CloudWatch | Azure Monitor | Cloud Monitoring |
| Secrets | Secrets Manager | Key Vault | Secret Manager |
| DNS | Route 53 | Azure DNS | Cloud DNS |
| CDN | CloudFront | Front Door | Cloud CDN |

### IAM: the most asked AWS topic

- **User:** a person or app with long-term credentials. **Group:** users with the same permissions.
- **Role:** a set of permissions that something *assumes* temporarily (an EC2 server, a Lambda, a CI job). **Prefer roles over access keys.**
- **Policy:** JSON saying who may do which actions on which resources.
- **Least privilege:** give only what is needed.
- Always: MFA on root and admins, never use the root account for daily work, no access keys in code.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::myapp-uploads/*"
  }]
}
```

### VPC: your private network

```
VPC 10.0.0.0/16
 ├─ Public subnet  10.0.1.0/24  → route to Internet Gateway   (load balancer, bastion)
 ├─ Private subnet 10.0.2.0/24  → route to NAT Gateway        (app servers)
 └─ Private subnet 10.0.3.0/24  → no internet route           (database)
```

- **Internet Gateway:** door to the internet for public subnets.
- **NAT Gateway:** lets private servers go *out* (updates, APIs) but not be reached from outside.
- **Security Group:** firewall at the *instance* level, **stateful** (reply traffic is automatically allowed), allow rules only.
- **NACL:** firewall at the *subnet* level, **stateless**, allow and deny rules.
- Put databases in private subnets, always.

### Compute choices

| Option | Choose when |
|---|---|
| **EC2** | Full control, lift-and-shift, special needs |
| **ECS / Fargate** | Containers without running Kubernetes |
| **EKS** | You need Kubernetes |
| **Lambda** | Short event-driven tasks, spiky traffic, pay per run |

### Storage

- **S3:** objects (files, backups, static sites). Classes: Standard, Infrequent Access, Glacier (archive). Enable **versioning**, **encryption**, and **block public access**. Use **lifecycle rules** to move old data to cheaper classes.
- **EBS:** disk attached to one EC2. **EFS:** shared file system.

### High availability and scaling

- **Region** = a geographic area. **Availability Zone (AZ)** = separate data centre inside it. Spread across **at least 2 AZs**.
- **Auto Scaling Group:** adds/removes EC2 based on load or schedule.
- **ALB** distributes traffic and health-checks targets.
- **RDS Multi-AZ:** standby copy for failover. **Read replicas:** scale reads.
- Design for failure: assume any single machine or AZ can disappear.

### Typical 3-tier architecture

```
Users → Route 53 → CloudFront → ALB (public subnets, 2 AZs)
                                  ↓
                   App servers / containers (private subnets, Auto Scaling)
                                  ↓
                   RDS Multi-AZ (private subnets) + S3 for files
```

### Cost control (FinOps)

- Set **billing alerts** and **budgets** on day 1.
- Right-size instances; turn off dev environments at night.
- Pricing: **On-Demand** (flexible), **Reserved / Savings Plans** (commit 1-3 years, cheaper), **Spot** (up to a large discount, can be interrupted; good for batch and stateless).
- Tag everything (`team`, `env`, `service`) so you can see who spends what.
- Watch hidden costs: NAT gateway data, cross-AZ and internet data transfer, idle load balancers, unattached volumes, old snapshots.

### Shared responsibility model

AWS secures the cloud itself (hardware, data centres, the managed service internals). **You** secure what you put in it (IAM, data, OS patches on EC2, security group rules, encryption choices).

### Useful AWS CLI

```bash
aws sts get-caller-identity                 # who am I?
aws s3 ls s3://myapp-uploads
aws s3 sync ./build s3://my-site --delete
aws ec2 describe-instances --query 'Reservations[].Instances[].[InstanceId,State.Name]'
aws logs tail /aws/lambda/my-func --follow
aws eks update-kubeconfig --name my-cluster
```

## 💻 Code Example — Deploy a Static Site + Invalidate CDN

```bash
#!/usr/bin/env bash
set -euo pipefail

BUCKET="my-site-prod"
DIST_ID="E123ABC456XYZ"      # CloudFront distribution id

npm ci && npm run build

# upload; long cache for hashed assets, short for html
aws s3 sync build/ "s3://$BUCKET" --delete \
  --exclude "*.html" --cache-control "public,max-age=31536000,immutable"
aws s3 sync build/ "s3://$BUCKET" --exclude "*" --include "*.html" \
  --cache-control "no-cache"

aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*"
echo "Deployed."
```

### Least-privilege role for GitHub Actions (OIDC trust)

```json
{
  "Effect": "Allow",
  "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": {
    "StringEquals": { "token.actions.githubusercontent.com:sub": "repo:myorg/myrepo:ref:refs/heads/main" }
  }
}
```

Only the `main` branch of that one repo can assume the role. No stored AWS keys.

## 🌍 Real-World Use

- **MERN on AWS:** React build on S3 + CloudFront, Node API in ECS Fargate behind an ALB, MongoDB Atlas or DocumentDB, secrets in Secrets Manager, logs in CloudWatch.
- **Event-driven:** a file lands in S3 → Lambda resizes the image → saves a thumbnail.
- **Cost story for interviews:** "I found idle NAT gateways and dev instances running at night and cut the monthly bill by X% with a schedule and right-sizing."

## 🎯 Likely Interview Questions

1. **IAM user vs role?** — A user has long-term credentials. A role is assumed temporarily and gives short-lived credentials. Use roles for services, CI and cross-account access.
2. **Security group vs NACL?** — Security group: instance-level, stateful, allow rules only. NACL: subnet-level, stateless, allow and deny rules.
3. **Public vs private subnet?** — A public subnet routes to an Internet Gateway. A private subnet has no direct inbound route, and goes out through a NAT gateway if needed.
4. **How do you make an app highly available on AWS?** — Multiple AZs, load balancer, Auto Scaling group, Multi-AZ database, health checks, stateless app servers, and backups.
5. **EC2 vs ECS vs EKS vs Lambda?** — EC2: raw servers. ECS/Fargate: simpler container runs. EKS: managed Kubernetes. Lambda: functions for short event-driven tasks.
6. **How do you secure an S3 bucket?** — Block public access, least-privilege policies, encryption, versioning, access logging, and VPC endpoints where needed.
7. **How would you reduce an AWS bill?** — Find the biggest costs in Cost Explorer, right-size, remove idle resources, use Savings Plans/Spot, S3 lifecycle rules, schedule non-prod shutdown, and check data-transfer costs.
8. **What is a bastion host and is there a better way?** — A hardened public server used to SSH into private servers. Better today: AWS Systems Manager Session Manager, with no open SSH port.
9. **Vertical vs horizontal scaling?** — Vertical: a bigger machine. Horizontal: more machines. Horizontal is more resilient and is the cloud default.
10. **What is the shared responsibility model?** — The provider secures the infrastructure of the cloud. You secure your data, access, and configuration within it.
11. **RTO and RPO?** — RTO: how long you can be down. RPO: how much data you can afford to lose. They drive the backup and DR design.
12. **Disaster recovery strategies?** — Backup & restore (cheapest, slowest), pilot light, warm standby, multi-site active-active (most expensive, fastest).
13. **How can an EC2 instance read S3 without access keys?** — Attach an IAM role (instance profile) to the instance.
14. **What is a CDN and why use it?** — A global cache (CloudFront) that serves content from locations near users. Lower latency, less load on the origin, and DDoS protection.
15. **What is the difference between Application and Network Load Balancer?** — ALB works at layer 7 (HTTP, path/host routing). NLB works at layer 4 (TCP/UDP, very high throughput, static IPs).

---

[← Terraform & Ansible](07-terraform-ansible.md) | [Index](../README.md) | [Next: Monitoring & Observability →](09-monitoring-observability.md)
