# Chapter 150 — Linux & Networking for DevOps

## 📖 Definition

Almost every server, container and cloud machine runs **Linux**. **Networking** is how those machines talk. Most production problems are really one of: a full disk, a stuck process, a wrong permission, a DNS error, a blocked port, or an expired certificate.

## 🧠 Explanation

### Commands you must know cold

| Task | Command | Plain meaning |
|---|---|---|
| Where am I / list files | `pwd`, `ls -la` | Show folder and hidden files with permissions |
| Search text | `grep -rn "error" /var/log` | Find lines containing "error" |
| Follow a log live | `tail -f app.log` | Watch new lines as they arrive |
| Processes | `ps aux`, `top`, `htop` | What is running and using CPU/memory |
| Kill a process | `kill <pid>`, `kill -9 <pid>` | Ask nicely / force stop |
| Disk space | `df -h`, `du -sh *` | Free space / size of each folder |
| Memory | `free -h` | RAM and swap use |
| Open ports | `ss -tulpn` | Which program listens on which port |
| Services | `systemctl status nginx` | Is the service running? |
| Service logs | `journalctl -u nginx -f` | Logs for one service |
| Permissions | `chmod 640 file`, `chown user:group file` | Change who can read/write/run |

### File permissions in 60 seconds

`-rwxr-xr--` means: owner can read/write/execute, group can read/execute, others can only read.

Numbers: **r=4, w=2, x=1**. So `755` = owner 7 (rwx), group 5 (r-x), others 5 (r-x). `600` = only the owner can read/write (right for SSH keys).

### Process and signals

- `SIGTERM (15)`: "please shut down" (the app can clean up). Kubernetes and `docker stop` send this first.
- `SIGKILL (9)`: immediate kill, no cleanup. Last resort.
- A **zombie** is a finished process whose parent has not collected its exit status.

### The 7 steps of "I typed a URL" (networking basics)

1. Browser asks **DNS** to turn `example.com` into an IP.
2. Opens a **TCP** connection (3-way handshake: SYN, SYN-ACK, ACK).
3. For HTTPS, does a **TLS handshake** (certificate check, agree on keys).
4. Sends an **HTTP** request.
5. Passes through a **load balancer** / reverse proxy.
6. App handles it, maybe calls a database.
7. Response returns the same way.

When "the site is down", walk down this list. That is the troubleshooting method.

### Networking cheat sheet

| Term | Simple meaning |
|---|---|
| IP address | Address of a machine (`10.0.1.5`) |
| Subnet / CIDR | A block of addresses; `10.0.0.0/24` = 256 addresses |
| Port | A door on the machine; 80 HTTP, 443 HTTPS, 22 SSH, 27017 MongoDB |
| DNS record `A` | name → IPv4 |
| DNS record `CNAME` | name → another name |
| NAT | Private machines share one public IP to reach the internet |
| Firewall / Security group | Rules for which traffic is allowed |
| Load balancer | Spreads traffic over several servers |
| Reverse proxy | Sits in front of apps (nginx) and forwards requests |

### Troubleshooting commands

```bash
ping 8.8.8.8                 # is the internet reachable at all?
dig example.com +short       # does DNS resolve?
curl -v https://example.com  # see TLS + HTTP details
curl -I http://localhost:3000/health   # does my app answer?
ss -tulpn | grep 3000        # is anything actually listening on 3000?
traceroute example.com       # where does the path break?
openssl s_client -connect example.com:443 -servername example.com  # inspect certificate
```

## 💻 Code Example — A Safe Bash Script

Scripts that fail quietly are dangerous. Start every script with strict mode.

```bash
#!/usr/bin/env bash
set -euo pipefail   # -e stop on error, -u error on unset variable, pipefail catch pipe errors

# Back up a folder, keep the last 7 backups
SRC="/var/www/uploads"
DEST="/backups"
STAMP="$(date +%F)"

mkdir -p "$DEST"
tar -czf "$DEST/uploads-$STAMP.tar.gz" "$SRC"

# delete older than 7 days
find "$DEST" -name "uploads-*.tar.gz" -mtime +7 -delete

echo "Backup done: $DEST/uploads-$STAMP.tar.gz"
```

Run it nightly with cron:

```bash
# crontab -e   → minute hour day month weekday command
0 2 * * * /opt/scripts/backup.sh >> /var/log/backup.log 2>&1
```

### Serving a Node app with nginx (reverse proxy)

```nginx
server {
    listen 80;
    server_name myapp.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;     # forward to Node
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
    }
}
```

## 🌍 Real-World Use

- **"Disk is full" alert at 3 AM:** `df -h` finds the full volume, `du -sh /var/log/*` finds a huge log, rotate or delete, then add log rotation so it never repeats.
- **"App can't connect to the database":** `ss` shows nothing on 27017, `systemctl status mongod` shows it crashed, `journalctl` shows it ran out of memory.
- **"Site shows a security warning":** `openssl s_client` shows the certificate expired yesterday; renew and add an expiry alert.

## 🎯 Likely Interview Questions

1. **A server is slow. How do you investigate?** — `top` for CPU/memory, `df -h` for disk, `iostat` for disk I/O, `ss` for connections, check logs with `journalctl`. Find which resource is saturated, then find the process using it.
2. **What does `chmod 755` mean?** — Owner: read, write, execute. Group and others: read and execute.
3. **Difference between `kill` and `kill -9`?** — `kill` sends SIGTERM, a polite request that lets the app clean up. `kill -9` sends SIGKILL, which stops it immediately with no cleanup.
4. **What happens when you type a URL and press Enter?** — DNS lookup → TCP connection → TLS handshake → HTTP request → load balancer → app → response.
5. **How do you find which process is using port 8080?** — `ss -tulpn | grep 8080` or `lsof -i :8080`.
6. **What is the difference between a process and a thread?** — A process has its own memory space. Threads inside a process share memory.
7. **What is a load average?** — Average number of processes waiting for CPU over 1, 5 and 15 minutes. If it is higher than the number of CPU cores for a long time, the machine is overloaded.
8. **TCP vs UDP?** — TCP is reliable and ordered (web, SSH). UDP is faster with no delivery guarantee (DNS, video calls).
9. **What is a CIDR block, e.g. `/24`?** — The number of fixed network bits. `/24` leaves 8 bits for hosts, so 256 addresses.
10. **A site works by IP but not by name. What is wrong?** — DNS. Check the record with `dig`, and check whether the DNS change has propagated.

---

[← DevOps Fundamentals](01-devops-fundamentals.md) | [Index](../README.md) | [Next: Git & Branching →](03-git-branching.md)
