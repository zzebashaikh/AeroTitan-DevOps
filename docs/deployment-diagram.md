# AeroTitan — Deployment Diagram

This document describes the end-to-end deployment pipeline and runtime topology for the AeroTitan DevOps project.

---

## CI/CD Deployment Pipeline

```
┌──────────────┐
│  Developer   │
│  (Local Dev) │
└──────┬───────┘
       │ git push
       ▼
┌──────────────┐
│   GitHub     │
│  Repository  │
└──────┬───────┘
       │ webhook / poll
       ▼
┌──────────────┐
│   Jenkins    │
│  CI/CD Pipe  │
└──────┬───────┘
       │
       ├──────────────────────────────────────────┐
       │                                          │
       ▼                                          ▼
┌──────────────┐                          ┌──────────────┐
│ Build & Test │                          │   Stages:    │
│              │                          │ 1. Checkout  │
│ Frontend:    │                          │ 2. FE Build  │
│ npm build    │                          │ 3. BE Build  │
│              │                          │ 4. Tests     │
│ Backend:     │                          │ 5. Docker    │
│ pip install  │                          │ 6. Push      │
│ pytest       │                          │ 7. K8s Deploy│
└──────┬───────┘                          └──────────────┘
       │
       ▼
┌──────────────┐
│ Docker Build │
│              │
│ frontend img │
│ backend img  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Docker Images│
│  (Registry)  │
└──────┬───────┘
       │ kubectl apply
       ▼
┌──────────────┐
│ Kubernetes   │
│   Cluster    │
│              │
│ namespace:   │
│  aerotitan   │
└──────┬───────┘
       │
       ├────────────────┬────────────────┐
       ▼                ▼                ▼
┌────────────┐  ┌────────────┐  ┌────────────┐
│ Monitoring │  │  Logging   │  │   Vault    │
│ Prom+Graf  │  │ ELK Stack  │  │  Secrets   │
└────────────┘  └────────────┘  └────────────┘
```

---

## Simplified Flow

```
Developer
    ↓
GitHub
    ↓
Jenkins
    ↓
Docker Build
    ↓
Docker Images
    ↓
Kubernetes
    ↓
Monitoring & Logging
```

---

## Jenkins Pipeline Stages

| Stage | Action | Output |
|---|---|---|
| 1. Git Checkout | Pull source from SCM | Working tree |
| 2. Build Frontend | `npm install && npm run build` | `frontend/dist/` |
| 3. Build Backend | `pip install -r requirements.txt` | Python env |
| 4. Run Tests | `pytest test_app.py -v` | Test report |
| 5. Build Docker Images | `docker build` frontend + backend | Tagged images |
| 6. Push Images | Push to Docker registry | Images in registry |
| 7. Deploy to Kubernetes | `kubectl apply -f kubernetes/` | Running pods |

**Pipeline file:** `Jenkinsfile`

---

## Local Deployment (Docker Compose)

```
Developer Machine
       │
       ▼
docker-compose up --build
       │
       ├── mysql          (internal :3306)
       ├── backend        (host :15000 → container :5000)
       ├── frontend       (host :3002 → container :80)
       ├── prometheus     (host :9090)
       ├── grafana        (host :3001)
       ├── elasticsearch  (host :9200)
       ├── logstash       (host :5044)
       ├── kibana         (host :5601)
       └── vault          (host :8200)
```

**Compose file:** `docker-compose.yml`

---

## Cloud Deployment (Terraform + EC2)

```
Terraform Apply
       │
       ▼
┌─────────────────────────────────────┐
│              AWS                     │
│  ┌───────────────────────────────┐ │
│  │ VPC (10.0.0.0/16)             │ │
│  │  ┌─────────────────────────┐  │ │
│  │  │ Public Subnet           │  │ │
│  │  │  ┌───────────────────┐  │  │ │
│  │  │  │ EC2 (Ubuntu 22.04)│  │  │ │
│  │  │  │ Docker pre-installed│  │  │ │
│  │  │  │ docker-compose up │  │  │ │
│  │  │  └───────────────────┘  │  │ │
│  │  └─────────────────────────┘  │ │
│  │  Security Group (22,80,443)   │ │
│  └───────────────────────────────┘ │
└─────────────────────────────────────┘
```

**Terraform files:** `terraform/main.tf`, `terraform/variables.tf`, `terraform/outputs.tf`

---

## Kubernetes Deployment Topology

```
Namespace: aerotitan
├── ConfigMap (app configuration)
├── Secrets (DB credentials)
├── MySQL Deployment + Service
├── Backend Deployment + Service + HPA (2–5 replicas)
└── Frontend Deployment + Service (NodePort 30080)
```

**Manifests:** `kubernetes/*.yaml`

---

## Environment Access Points

| Environment | Frontend | Backend API | Monitoring |
|---|---|---|---|
| Local dev (Vite) | http://localhost:3000 | http://localhost:15000 | — |
| Docker Compose | http://localhost:3002 | http://localhost:15000 | Grafana :3001, Prometheus :9090 |
| Kubernetes | NodePort :30080 | ClusterIP :5000 | Per cluster setup |

---

See also: [architecture-diagram.md](architecture-diagram.md) | [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)
