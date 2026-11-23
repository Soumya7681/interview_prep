# Chapter 155 — Infrastructure as Code: Terraform & Ansible

## 📖 Definition

**Infrastructure as Code (IaC)** means you describe servers, networks and databases in text files, store them in git, and let a tool create them. No clicking in the console.

- **Terraform** (and its open-source fork **OpenTofu**) *provisions* infrastructure: VPCs, servers, databases, Kubernetes clusters.
- **Ansible** *configures* machines: install packages, copy files, start services.

## 🧠 Explanation

### Why IaC

| Problem with clicking | IaC fix |
|---|---|
| Nobody knows what was changed | Every change is a reviewed pull request |
| Cannot rebuild after a disaster | Run the code again |
| Dev and prod drift apart | Same code, different variables |
| Hard to copy an environment | Reuse a module |

### Declarative vs imperative

- **Declarative** (Terraform): you say *what* you want ("3 servers"). The tool works out the steps.
- **Imperative** (a shell script): you say *how* ("create server, then another, then another").

### Terraform workflow

```
write code → terraform init → terraform plan → (review!) → terraform apply
```

- `init` downloads providers and sets up the backend.
- `plan` shows what *would* change (create / update / destroy). Always read it.
- `apply` makes the change.
- `destroy` removes everything.

### Core concepts

| Concept | Meaning |
|---|---|
| **Provider** | Plugin for a platform (aws, azurerm, google, kubernetes) |
| **Resource** | A thing to create (`aws_instance`, `aws_s3_bucket`) |
| **Data source** | Read something that already exists |
| **Variable / Output** | Input / result of a module |
| **Module** | Reusable bundle of resources |
| **State** | File mapping your code to the real resources |
| **Backend** | Where state is stored |

### State (the most important topic)

State is Terraform's memory. Without it, Terraform does not know what it already created.

- **Never** keep state only on your laptop for a team. Use a **remote backend** (S3 bucket + DynamoDB table or S3 native locking, Terraform Cloud, GCS).
- **Locking** prevents two people applying at once and corrupting state.
- State can contain secrets in plain text, so **encrypt it and restrict access**. Never commit it to git.

### Important commands

| Command | Use |
|---|---|
| `terraform fmt` / `validate` | Style and syntax checks |
| `terraform plan -out=tfplan` | Save the exact plan to apply later |
| `terraform state list` / `show` | Inspect state |
| `terraform import` | Bring an existing resource under Terraform |
| `terraform taint` / `-replace=` | Force recreate one resource |
| `terraform workspace` | Several states from one config (small differences only) |

### Drift

**Drift** = real infrastructure no longer matches the code (somebody changed it by hand). `terraform plan` reveals it. Fix by applying (reverting the manual change) or by updating the code to match.

### Count vs for_each

- `count`: makes N copies, tracked by index. Removing one in the middle shifts the others and may *destroy* resources.
- `for_each`: tracked by a key. Safer for sets and maps.

### Terraform in CI/CD

1. Pull request → pipeline runs `fmt`, `validate`, security scan (tfsec/Checkov), and `plan`.
2. The plan is posted as a PR comment for review.
3. After merge and approval → `apply` using the saved plan.
4. Use OIDC/role assumption for credentials, never long-lived keys.

**If an apply fails halfway:** Terraform records what *was* created in state. Read the error, fix the cause (permissions, quota, name clash), and run `plan`/`apply` again. It continues from where it stopped. If a resource was created but not recorded, use `terraform import`.

### Ansible

- **Agentless:** connects over SSH. Nothing to install on the target.
- **Inventory:** list of hosts. **Playbook:** YAML of tasks. **Role:** reusable set of tasks.
- **Idempotent:** running it twice gives the same result. "Install nginx" does nothing the second time.
- **Handlers:** run only when something changed (restart nginx only if config changed).
- **Ansible Vault** encrypts secrets in repo files.

### Terraform vs Ansible vs CloudFormation vs Pulumi

| Tool | Best at |
|---|---|
| Terraform / OpenTofu | Multi-cloud provisioning |
| CloudFormation | AWS-only, native |
| Pulumi / CDK | Define infrastructure in real programming languages |
| Ansible | Configuring servers, app deployment, one-off automation |

Common pattern: Terraform creates the servers, Ansible configures them. Or skip Ansible by baking images (Packer) and using containers (**immutable infrastructure**).

## 💻 Code Example — Terraform: S3 Bucket + EC2 Server

```hcl
# main.tf
terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {                       # remote state
    bucket         = "my-team-tfstate"
    key            = "dev/app.tfstate"
    region         = "ap-south-1"
    dynamodb_table = "tf-locks"        # locking
    encrypt        = true
  }
}

provider "aws" {
  region = var.region
}

variable "region"        { default = "ap-south-1" }
variable "instance_type" { default = "t3.micro" }
variable "env"           { default = "dev" }

resource "aws_s3_bucket" "assets" {
  bucket = "myapp-${var.env}-assets"
  tags   = { Env = var.env, ManagedBy = "terraform" }
}

resource "aws_security_group" "web" {
  name = "web-${var.env}"
  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "web" {
  ami                    = "ami-0abcdef1234567890"   # placeholder: use a real AMI id
  instance_type          = var.instance_type
  vpc_security_group_ids = [aws_security_group.web.id]
  tags                   = { Name = "web-${var.env}" }
}

output "server_ip" {
  value = aws_instance.web.public_ip
}
```

```bash
terraform init
terraform plan -var env=dev -out=tfplan
terraform apply tfplan
terraform destroy -var env=dev
```

### Using a module for dev/prod

```hcl
module "app_dev"  { source = "./modules/app"  env = "dev"  instance_type = "t3.micro" }
module "app_prod" { source = "./modules/app"  env = "prod" instance_type = "t3.large" }
```

### Ansible playbook

```yaml
# site.yml
- hosts: web
  become: true
  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Copy config
      ansible.builtin.template:
        src: nginx.conf.j2
        dest: /etc/nginx/nginx.conf
      notify: Restart nginx           # handler runs only if file changed

    - name: Ensure nginx is running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Restart nginx
      ansible.builtin.service:
        name: nginx
        state: restarted
```

```bash
ansible-playbook -i inventory.ini site.yml --check   # dry run
ansible-playbook -i inventory.ini site.yml
```

## 🌍 Real-World Use

- **Disaster recovery:** a region fails, and the team runs the same Terraform in another region.
- **Environment per branch:** spin up a copy of production for testing, destroy it afterward to save money.
- **Guardrails:** policy as code (OPA, Sentinel) blocks plans that open port 22 to the world or create unencrypted buckets.
- **Server fleet patching** with Ansible across hundreds of machines in one run.

## 🎯 Likely Interview Questions

1. **What is Terraform state and why is it important?** — A record of what Terraform manages, mapping code to real resources. It enables plans and updates. Keep it remote, locked and encrypted.
2. **How do you prevent two people applying at the same time?** — State locking through the remote backend, such as DynamoDB with S3, or Terraform Cloud.
3. **What is drift and how do you detect it?** — Real infrastructure changed outside Terraform. `terraform plan` (run on a schedule) shows differences. Then reconcile by applying or updating code.
4. **`plan` vs `apply`?** — Plan previews the changes without making them. Apply executes them. Save the plan and apply that exact file in pipelines.
5. **How do you import an existing resource?** — Write the resource block, then run `terraform import <address> <id>` (or an `import` block), and run `plan` until it shows no changes.
6. **Terraform vs Ansible?** — Terraform provisions infrastructure declaratively. Ansible configures software on machines. They are often used together.
7. **What does idempotent mean?** — Running the same operation many times gives the same end result, with no extra side effects.
8. **How do you manage secrets in Terraform?** — Do not hardcode them. Pull from a secret manager at runtime, mark variables `sensitive`, and protect the state because it can still contain values.
9. **A teammate changed a security group in the console. What happens on next apply?** — Terraform sees the drift and reverts it to match code (or you update the code if the change was intended).
10. **`count` vs `for_each`?** — `count` is index-based and can cause surprising destroys when the list changes. `for_each` uses stable keys.
11. **How do you structure Terraform for multiple environments?** — Reusable modules plus a separate state and variable file per environment (directories or workspaces), with shared modules versioned.
12. **How does Terraform run in CI/CD?** — Pull request runs fmt, validate, scan and plan. Reviewer approves the plan. After merge, apply runs with short-lived credentials.
13. **A `terraform apply` failed halfway. Now what?** — Read the error, fix it, and re-run plan/apply. State reflects what was created. Import anything created but unrecorded.
14. **What is immutable infrastructure?** — Never patch servers in place. Build a new image, replace the old servers with new ones. It avoids configuration drift.

---

[← CI/CD Pipelines & GitOps](06-cicd-pipelines.md) | [Index](../README.md) | [Next: AWS & Cloud →](08-aws-cloud.md)
