# Docker Setup & Update Guide

## Prerequisites

- Docker Desktop installed and running
- GitLab account with access to the project
- Personal Access Token or Deploy Token with `read_registry` scope

---

## Initial Setup

### 1. Get GitLab Access Token

**Option A: Personal Access Token**

- Go to GitLab → User Settings → Access Tokens
- Create new token with `read_registry` scope
- Save the token (you won't see it again)

**Option B: Deploy Token (recommended for servers)**

- Go to Project → Settings → Repository → Deploy Tokens
- Create token with `read_registry` scope
- Copy both username and token

### 2. Login to GitLab Container Registry

```bash
docker login registry.gitlab.com -u <username>
# Paste token when prompted
```

### 3. Pull and Run Frontend

**Option A: Using Docker Compose (Recommended)**

```bash
# Pull latest image
docker compose -f docker-compose.frontend.yml pull

# Start container
docker compose -f docker-compose.frontend.yml up -d

# Check logs
docker compose -f docker-compose.frontend.yml logs -f
```

**Option B: Using Docker Run**

```bash
# Pull latest image
docker pull registry.gitlab.com/ruyi-group/s3-ip-tripwise:latest

# Run container
docker run -d --name tripwise-frontend -p 3001:3000 \
  -e REACT_APP_API_URL=http://host.docker.internal:8081 \
  registry.gitlab.com/ruyi-group/s3-ip-tripwise:latest
```

### 4. Verify Application

- Open browser: http://localhost:3001
- Check container status: `docker ps`
- View logs: `docker logs -f tripwise-frontend`

---

## Update Workflow

When CI/CD pushes a new image to the registry:

### Using Docker Compose (Recommended)

```bash
# Pull new image and recreate container
docker compose -f docker-compose.frontend.yml pull
docker compose -f docker-compose.frontend.yml up -d --force-recreate

# Check logs
docker compose -f docker-compose.frontend.yml logs -f
```

### Using Docker Run

```bash
# Stop and remove old container
docker rm -f tripwise-frontend

# Pull latest image
docker pull registry.gitlab.com/ruyi-group/s3-ip-tripwise:latest

# Run new container
docker run -d --name tripwise-frontend -p 3001:3000 \
  -e REACT_APP_API_URL=http://host.docker.internal:8081 \
  registry.gitlab.com/ruyi-group/s3-ip-tripwise:latest
```

---

## Port Configuration

| Service  | Container Port | Host Port | Access URL            |
| -------- | -------------- | --------- | --------------------- |
| Frontend | 3000           | 3001      | http://localhost:3001 |
| Backend  | 8081           | 8081      | http://localhost:8081 |

