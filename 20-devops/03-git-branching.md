# Chapter 151 — Git & Branching Strategy

## 📖 Definition

**Git** tracks every change to your code as a chain of snapshots called *commits*. In DevOps, git is the **source of truth**: application code, pipeline files, Terraform and Kubernetes manifests all live in git, and changes happen through pull requests.

## 🧠 Explanation

### The three areas

```
Working directory  →  git add  →  Staging area  →  git commit  →  Local repo  →  git push  →  Remote
```

### Commands you will be asked about

| Command | What it does |
|---|---|
| `git status` / `git log --oneline --graph` | See state / history |
| `git switch -c feature/login` | Create and move to a new branch |
| `git merge feature/login` | Join another branch into the current one |
| `git rebase main` | Replay my commits on top of the latest `main` |
| `git stash` | Park uncommitted work temporarily |
| `git cherry-pick <sha>` | Copy one commit onto the current branch |
| `git revert <sha>` | Make a *new* commit that undoes an old one (safe) |
| `git reset --hard <sha>` | Move the branch back and **discard** changes (dangerous on shared branches) |
| `git tag v1.4.0` | Mark a release point |
| `git bisect` | Binary-search history to find which commit broke something |

### Merge vs Rebase

- **Merge** keeps history exactly as it happened and adds a merge commit. Safe.
- **Rebase** rewrites your commits on top of the latest base, giving a straight line. Neat, but **never rebase a branch other people already use**, because it rewrites shared history.

### Reset vs Revert

- `git revert` → adds a new commit that cancels a bad one. History stays. **Use on shared branches.**
- `git reset` → moves the pointer back. History is lost. Use only on your own local work.

### Branching strategies

| Strategy | How it works | Best for |
|---|---|---|
| **GitFlow** | `main`, `develop`, `feature/*`, `release/*`, `hotfix/*` | Scheduled releases, versioned products |
| **GitHub Flow** | `main` + short feature branches + pull requests | Web apps deployed often |
| **Trunk-Based** | Everyone commits to `main` (or very short branches), uses feature flags | High-performing CI/CD teams |

DevOps teams usually prefer **trunk-based or GitHub Flow**: short-lived branches, small pull requests, and every merge can go to production.

### Semantic versioning

`MAJOR.MINOR.PATCH` → `2.4.1`

- PATCH: bug fix, nothing breaks.
- MINOR: new feature, backwards compatible.
- MAJOR: breaking change.

### Protecting `main`

Settings that matter: require pull requests, require at least one review, require CI checks to pass, block force-push, and require signed commits if your company needs it.

### Solving a merge conflict

1. `git merge main` → git reports conflicts.
2. Open the files and look for markers:
   ```
   <<<<<<< HEAD
   your version
   =======
   their version
   >>>>>>> main
   ```
3. Edit to the final correct text and delete the markers.
4. `git add file && git commit`.

## 💻 Code Example — A Normal Day

```bash
git switch main && git pull                 # start from latest
git switch -c feature/add-health-check      # new branch

# ...edit code...
git add .
git commit -m "feat: add /health endpoint"

git fetch origin
git rebase origin/main                      # bring in teammates' work
git push -u origin feature/add-health-check # then open a pull request
```

### Undo a bad commit that is already on `main`

```bash
git log --oneline -5          # find the bad commit sha
git revert a1b2c3d            # new commit that cancels it
git push                      # pipeline redeploys the fixed version
```

### Stop secrets from being committed

```bash
# .gitignore
.env
*.pem
node_modules/
terraform.tfstate*
.terraform/
```

If a secret was already pushed: **rotate the secret first** (it is compromised the moment it was pushed), then clean history with `git filter-repo` or BFG. Deleting the file in a new commit is not enough, because the old commit still contains it.

## 🌍 Real-World Use

- **GitOps:** the desired state of production lives in a git repo. To change production you open a pull request. History gives you an audit trail and rollback is `git revert`.
- **Pipelines** trigger from git events: push, pull request, tag. A tag like `v1.4.0` can trigger the production release.
- **Conventional commits** (`feat:`, `fix:`, `chore:`) let tools generate changelogs and version numbers automatically.

## 🎯 Likely Interview Questions

1. **Merge vs rebase?** — Merge preserves history with a merge commit. Rebase replays commits to make a linear history, but rewrites them, so avoid it on shared branches.
2. **Revert vs reset?** — Revert adds a new undo commit and is safe for shared branches. Reset moves the branch pointer and loses history, so use it only locally.
3. **You committed a password to git. What now?** — Rotate it immediately. Then remove it from history (`git filter-repo`/BFG), force-push, and ask others to re-clone. Add secret scanning to prevent a repeat.
4. **Which branching strategy would you use and why?** — Trunk-based or GitHub Flow for continuous deployment: small changes, fast feedback, fewer merge conflicts. GitFlow when you ship versioned releases on a schedule.
5. **What is `git cherry-pick` for?** — Applying one specific commit to another branch, such as a hotfix to a release branch.
6. **What does `git stash` do?** — Saves uncommitted changes aside so you can switch branches, then restore them with `git stash pop`.
7. **What is a detached HEAD?** — HEAD points to a commit instead of a branch. New commits made there can be lost unless you create a branch.
8. **How do you find which commit introduced a bug?** — `git bisect`: mark a good and a bad commit and git binary-searches the commits between them.
9. **What is a monorepo vs polyrepo?** — Monorepo: many projects in one repo (shared tooling, atomic changes, but needs scaling tools). Polyrepo: one repo per project (clear ownership, but harder cross-repo changes).
10. **How do you keep `main` always deployable?** — Branch protection, required reviews, required CI checks, small pull requests, and feature flags for unfinished work.

---

[← Linux & Networking](02-linux-networking.md) | [Index](../README.md) | [Next: Docker →](04-docker.md)
