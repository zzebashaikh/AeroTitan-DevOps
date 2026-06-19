# AeroTitan — Project Documentation

**Academic DevOps Project | Global Autonomous Cargo Aviation Platform**

---

## 1. Introduction

AeroTitan is a university DevOps capstone project that demonstrates end-to-end cloud-native engineering practices. The project combines a working cargo aviation management web application with a complete DevOps toolchain spanning containerization, CI/CD, infrastructure as code, orchestration, monitoring, logging, and secrets management.

The business context is AeroTitan Logistics, a fictional operator of autonomous air cargo networks. The application allows operators to manage shipments, track aircraft fleets, view mock telemetry data, and monitor overall system health. While the aviation domain provides realistic context, the primary learning objective is to design, build, and operate a production-style DevOps pipeline around a functional three-tier web application.

This document summarizes the project objectives, architecture, implementation details, and lessons learned during development and debugging.

---

## 2. Objectives

The project was designed to satisfy the following academic and technical objectives:

1. **Build a working full-stack application** — React dashboard with Flask REST API and MySQL persistence.
2. **Containerize all services** — Docker images for frontend, backend, and supporting infrastructure.
3. **Automate delivery** — Jenkins pipeline for build, test, image creation, and Kubernetes deployment.
4. **Provision cloud infrastructure** — Terraform scripts for AWS (VPC, subnet, security groups, EC2).
5. **Orchestrate at scale** — Kubernetes manifests with Deployments, Services, ConfigMaps, Secrets, and HPA.
6. **Implement observability** — Prometheus metrics collection and Grafana dashboards.
7. **Centralize logging** — ELK Stack (Elasticsearch, Logstash, Kibana) for structured JSON logs.
8. **Secure configuration** — HashiCorp Vault for database credentials and application secrets.
9. **Plan for failure** — Documented disaster recovery procedures for common outage scenarios.
10. **Produce submission-ready documentation** — Architecture diagrams, deployment flows, screenshots, and this report.

---

## 3. System Features

### Business Application Features

| Feature | Description |
|---|---|
| **Dashboard** | Overview of shipment and aircraft counts with charts |
| **Shipment Management** | Full CRUD for cargo shipments (origin, destination, weight, status) |
| **Aircraft Management** | Full CRUD for fleet aircraft (ID, name, operational status) |
| **Telemetry** | Mock real-time aircraft data (fuel, altitude, speed, engine health) |
| **System Health** | Backend, database, Vault, and resource utilization status |

### DevOps Features

- Multi-service `docker-compose.yml` orchestrating 10 containers
- Jenkins 7-stage CI/CD pipeline (`Jenkinsfile`)
- 10 Kubernetes manifest files with horizontal pod autoscaling
- Terraform AWS provisioning (VPC, IGW, subnet, route table, security group, EC2)
- Prometheus scraping of `/metrics` endpoint every 10 seconds
- Grafana dashboard setup for CPU, memory, request rate, and entity counts
- Logstash pipeline ingesting JSON logs into Elasticsearch
- Vault dev-mode integration with environment variable injection pattern

---

## 4. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| Frontend | React, Vite, Tailwind CSS | SPA with nginx in production |
| Backend | Flask, SQLAlchemy, Gunicorn | Python 3.11 |
| Database | MySQL | 8.0 |
| Containerization | Docker, Docker Compose | Multi-stage frontend build |
| CI/CD | Jenkins | Declarative pipeline |
| Orchestration | Kubernetes | Deployments, Services, HPA |
| Infrastructure | Terraform | AWS provider ~> 5.0 |
| Monitoring | Prometheus, Grafana | Custom `aerotitan_*` metrics |
| Logging | Elasticsearch, Logstash, Kibana | ELK 8.15 |
| Secrets | HashiCorp Vault | KV v2 pattern |

---

## 5. System Architecture

The AeroTitan platform follows a classic three-tier architecture extended with observability and security layers.

```
User (Browser)
      ↓
React Frontend (port 3000 dev / 3002 Docker)
      ↓  REST API
Flask Backend (port 5000 container / 15000 host on macOS)
      ↓
MySQL Database (port 3306 internal)
```

Supporting infrastructure runs alongside the application stack:

- **Docker** packages each service into isolated containers.
- **Kubernetes** schedules and scales workloads in a cluster environment.
- **Terraform** provisions AWS networking and compute resources.
- **Prometheus → Grafana** collects and visualizes application metrics.
- **Logstash → Elasticsearch → Kibana** processes and searches structured logs.
- **Vault** stores sensitive credentials outside source code.

See [architecture-diagram.md](architecture-diagram.md) for the full visual architecture.

---

## 6. DevOps Implementation

### Docker

Three application Dockerfiles (`frontend/Dockerfile`, `backend/Dockerfile`) plus `docker-compose.yml` define the complete local stack. The compose file runs MySQL, backend, frontend, Prometheus, Grafana, Elasticsearch, Logstash, Kibana, and Vault on a shared bridge network (`aerotitan-network`).

### Jenkins CI/CD

The `Jenkinsfile` implements a declarative pipeline with seven stages:

1. Git Checkout
2. Build Frontend (`npm install && npm run build`)
3. Build Backend (pip install dependencies)
4. Run Tests (`pytest test_app.py`)
5. Build Docker Images (tagged with build number)
6. Push Images (registry push commands for academic demo)
7. Deploy to Kubernetes (`kubectl apply` all manifests)

### Terraform

Terraform scripts in `terraform/` provision:

- VPC with DNS support
- Internet gateway and public route table
- Public subnet with auto-assign public IP
- Security group (SSH, HTTP, HTTPS, Kubernetes API)
- EC2 instance (Ubuntu 22.04) with Docker pre-installed via user data

### Kubernetes

Manifests in `kubernetes/` deploy the full application stack into the `aerotitan` namespace:

- `namespace.yaml`, `configmap.yaml`, `secrets.yaml`
- MySQL, backend, and frontend Deployments and Services
- `backend-hpa.yaml` for CPU-based horizontal scaling (2–5 replicas)

---

## 7. Monitoring and Logging

### Monitoring (Prometheus + Grafana)

The Flask backend exposes a `/metrics` endpoint using the `prometheus_client` library. Custom metrics include:

- `aerotitan_http_requests_total` — Request counter by method, endpoint, status
- `aerotitan_http_request_duration_seconds` — Request latency histogram
- `aerotitan_shipments_total` / `aerotitan_aircraft_total` — Entity gauges
- `aerotitan_cpu_usage_percent` / `aerotitan_memory_usage_percent` — System gauges

Prometheus (`monitoring/prometheus.yml`) scrapes `backend:5000` every 10 seconds. Grafana (port 3001) connects to Prometheus for dashboard visualization. Setup instructions are in `monitoring/GRAFANA_SETUP.md`.

### Logging (ELK Stack)

The backend uses structured JSON logging via `backend/logger.py`. Events logged include shipment/aircraft CRUD operations, login events, and application errors. Logstash (`logging/logstash.conf`) receives logs on port 5044, processes them, and forwards to Elasticsearch. Kibana (port 5601) provides search and visualization. See `logging/KIBANA_SETUP.md` and `logging/ELASTICSEARCH_NOTES.md`.

---

## 8. Security using Vault

HashiCorp Vault manages sensitive configuration without hardcoding credentials in source code. Managed secrets include `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `SECRET_KEY`.

In development, Vault runs in dev mode via Docker Compose with root token `dev-root-token`. The backend module `vault_integration.py` reads secrets from environment variables — in production, Vault Agent or a CSI driver would inject these at runtime.

```bash
export VAULT_ADDR=http://localhost:8200
export VAULT_TOKEN=dev-root-token
vault kv put secret/aerotitan DB_HOST=mysql DB_USER=aerotitan DB_PASSWORD=aerotitan_pass SECRET_KEY=my-secret
```

Full setup guide: `vault/VAULT_SETUP.md`.

---

## 9. Challenges Faced

### Port 5000 Conflict on macOS (AirPlay Receiver)

During local development and Docker Compose testing on macOS, the backend API was unreachable on the default port 5000. Investigation revealed that **macOS AirPlay Receiver** binds to port 5000 by default (System Settings → General → AirDrop & Handoff → AirPlay Receiver). This caused connection refused errors and prevented the frontend from communicating with the API.

**Resolution:**

1. Mapped the backend container to host port **15000** in `docker-compose.yml` (`15000:5000`).
2. Updated `frontend/vite.config.js` dev proxy to target `http://localhost:15000` for `/api`, `/health`, and `/metrics`.
3. The backend continues to listen on port 5000 **inside** the container; only the host mapping changed.
4. Nginx in the production frontend container proxies to `backend:5000` on the Docker network (unaffected).

After this change, API communication was fully restored. Health checks, CRUD operations, and metrics scraping all function correctly.

### Other Challenges

- **ELK memory requirements** — Elasticsearch needs sufficient RAM; `ES_JAVA_OPTS=-Xms512m -Xmx512m` was configured for local development.
- **MySQL startup timing** — Backend depends on MySQL health checks to avoid connection errors on first boot.
- **Kubernetes secrets** — Base64-encoded secrets in manifests are for academic demo only; production would use Vault or sealed secrets.

---

## 10. Conclusion

The AeroTitan project successfully demonstrates a complete DevOps lifecycle from application development through containerization, automated CI/CD, cloud infrastructure provisioning, Kubernetes orchestration, observability, logging, and secrets management. All 14 university deliverables are implemented and documented.

The macOS port conflict debugging experience highlights a real-world DevOps lesson: environment-specific issues require systematic diagnosis (checking port bindings, service logs, and network configuration) rather than assuming application bugs.

The project is ready for university submission and viva evaluation.

---

## 11. Future Scope

| Area | Enhancement |
|---|---|
| **Multi-region DR** | Active-passive failover with cross-region RDS backups |
| **GitOps** | ArgoCD or Flux for declarative Kubernetes deployments |
| **Real registry** | Push images to Docker Hub or AWS ECR in Jenkins |
| **Vault production mode** | HA Vault cluster with auto-unseal and dynamic DB credentials |
| **Ingress & TLS** | NGINX Ingress Controller with Let's Encrypt certificates |
| **Authentication** | JWT-based auth replacing the demo login endpoint |
| **Alerting** | Prometheus Alertmanager with Slack/PagerDuty notifications |
| **Infrastructure** | EKS cluster instead of single EC2 instance |

---

**Related Documentation**

- [architecture-diagram.md](architecture-diagram.md)
- [deployment-diagram.md](deployment-diagram.md)
- [disaster-recovery.md](disaster-recovery.md)
- [screenshots.md](screenshots.md)
- [final-submission-checklist.md](final-submission-checklist.md)
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DISASTER_RECOVERY.md](DISASTER_RECOVERY.md)
