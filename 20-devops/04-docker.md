# Chapter 152 — Docker & Containers

## 📖 Definition

A **container** packages your app *and everything it needs* (runtime, libraries, config) into one unit that runs the same on any machine. **Docker** is the most common tool to build and run containers.

Simple picture: a shipping container. It does not matter what ship or truck carries it, the contents stay the same. "It works on my machine" becomes "it works in the container, so it works everywhere".

## 🧠 Explanation

### Container vs Virtual Machine

| | Container | Virtual Machine |
|---|---|---|
| Includes | App + libraries | Full operating system |
| Size | MBs | GBs |
| Start time | Seconds | Minutes |
| Isolation | Shares host kernel | Own kernel |
| Use | Packaging apps | Strong isolation, different OS |

### The four words to know

- **Image:** a read-only template (the recipe). Built from a Dockerfile.
- **Container:** a running instance of an image (the cooked meal).
- **Registry:** where images are stored (Docker Hub, AWS ECR, GitHub Container Registry).
- **Dockerfile:** the text file with build steps.

### How it works inside (senior question)

Containers are normal Linux processes made isolated using two kernel features:
- **Namespaces** limit what a process can *see* (its own processes, network, filesystem).
- **cgroups** limit what a process can *use* (CPU, memory).

### Layers and caching

Each Dockerfile instruction creates a layer. Docker caches layers. If a layer has not changed, it is reused. So **put things that change rarely first** (install dependencies) and things that change often last (copy source code).

### Dockerfile: bad vs good

```dockerfile
# ❌ Bad: any code change re-installs all dependencies; big image; runs as root
FROM node:22
COPY . .
RUN npm install
CMD ["node", "server.js"]
```

```dockerfile
# ✅ Good: multi-stage, cached dependencies, small, non-root
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
USER node                         # do not run as root
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "server.js"]
```

Why it is better: copying `package*.json` first means `npm ci` only re-runs when dependencies change; `alpine` makes the image small; `USER node` limits damage if the app is compromised.

Add a `.dockerignore` so you do not copy junk or secrets into the image:

```
node_modules
.git
.env
*.log
```

### `CMD` vs `ENTRYPOINT`, `COPY` vs `ADD`

- `ENTRYPOINT` = the fixed program. `CMD` = default arguments, easily overridden. Together: `ENTRYPOINT ["node"]` + `CMD ["server.js"]`.
- `COPY` just copies files. `ADD` also unpacks archives and fetches URLs. Prefer `COPY`.

### Everyday commands

```bash
docker build -t myapp:1.0 .
docker run -d -p 8080:3000 --name web myapp:1.0   # host 8080 → container 3000
docker ps                       # running containers
docker logs -f web              # follow logs
docker exec -it web sh          # shell inside the container
docker stop web && docker rm web
docker images
docker system prune             # clean unused stuff
```

### Data: volumes

A container's filesystem disappears when it is removed. To keep data (a database), use a **volume**:

```bash
docker run -d -v mongo-data:/data/db mongo:7
```

### Networking

- Containers on the same **user-defined network** reach each other by *name* (DNS built in).
- `-p host:container` publishes a port to the outside world.
- Never use `localhost` to reach another container. `localhost` means *this* container.

## 💻 Code Example — MERN App with Docker Compose

```yaml
# docker-compose.yml
services:
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      retries: 5

  api:
    build: ./backend
    environment:
      MONGO_URL: mongodb://mongo:27017/app     # "mongo" = service name
    depends_on:
      mongo:
        condition: service_healthy
    ports:
      - "5000:5000"

  web:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - api

volumes:
  mongo-data:
```

```bash
docker compose up -d --build   # start everything
docker compose logs -f api     # watch the API
docker compose down            # stop (add -v to delete data too)
```

## 🌍 Real-World Use

- **Same image from laptop to production:** the image built in CI is the exact image deployed. No "works on my machine".
- **New developer onboarding:** `docker compose up` replaces a 2-page setup document.
- **Trimming cost:** a 1 GB image becomes 120 MB with multi-stage builds and alpine. Pulls are faster and the attack surface is smaller.
- **Security:** scan images in CI (Trivy) and run as non-root.

## 🎯 Likely Interview Questions

1. **What is the difference between an image and a container?** — An image is the read-only template. A container is a running instance created from it.
2. **Container vs VM?** — Containers share the host OS kernel, so they are lighter and faster. VMs include a full OS and give stronger isolation.
3. **Why do container filesystems lose data and how do you fix it?** — The writable layer is deleted with the container. Use volumes (or bind mounts) for data that must survive.
4. **How do you make a Docker image smaller?** — Multi-stage builds, small base images (alpine/distroless), `.dockerignore`, combine/clean in the same layer, and install only production dependencies.
5. **Explain Docker layer caching.** — Each instruction is a layer, and unchanged layers are reused. Order the Dockerfile from least-changing to most-changing to get fast rebuilds.
6. **`CMD` vs `ENTRYPOINT`?** — `ENTRYPOINT` is the program that always runs. `CMD` gives default arguments that can be overridden at `docker run`.
7. **How do two containers talk to each other?** — Put them on the same Docker network and use the service name as the host name.
8. **How do you pass secrets to a container?** — Not baked into the image or committed `.env`. Use runtime environment variables from a secret store, Docker/Kubernetes secrets, or a secret manager.
9. **What are namespaces and cgroups?** — Namespaces isolate what a process sees. Cgroups limit the resources it can use. Together they make a container.
10. **Your container keeps restarting. What do you check?** — `docker logs`, exit code (`docker inspect`; 137 often means out of memory), the health check, missing environment variables, and whether the port or dependency is available.
11. **Why shouldn't you run containers as root?** — If the app is compromised, root inside the container makes escape and damage much easier. Use a non-root user.
12. **What is the difference between `docker stop` and `docker kill`?** — `stop` sends SIGTERM and waits, then SIGKILL. `kill` sends SIGKILL (or a chosen signal) immediately.

---

[← Git & Branching](03-git-branching.md) | [Index](../README.md) | [Next: Kubernetes →](05-kubernetes.md)
