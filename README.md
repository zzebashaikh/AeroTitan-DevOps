# AeroTitan – Global Autonomous Cargo Aviation Platform

> Academic DevOps Project — A simplified cargo management dashboard with a complete cloud-native DevOps ecosystem.

## Project Overview

AeroTitan Logistics operates a next-generation autonomous air cargo network. This project demonstrates a **cloud-native modernization initiative** by building a small working business application and wrapping it with a complete DevOps toolchain.

**This is an academic project, NOT a production aviation platform.**

## Features

### Business Application
- **Shipment Management** — Full CRUD for cargo shipments (ID, origin, destination, weight, status)
- **Aircraft Management** — Full CRUD for aircraft fleet (ID, name, status)
- **Telemetry Dashboard** — Mock aircraft telemetry (fuel, altitude, speed, engine health)
- **System Health Dashboard** — Backend, database, K8s pod status, resource metrics

### DevOps Ecosystem
- **Docker** — Containerized frontend, backend, and MySQL
- **Jenkins** — CI/CD pipeline with build, test, and deploy stages
- **Kubernetes** — Deployments, Services, ConfigMaps, Secrets, HPA
- **Terraform** — AWS infrastructure (VPC, Subnet, Security Group, EC2)
- **Prometheus** — Metrics collection from `/metrics` endpoint
- **Grafana** — Dashboard setup for CPU, memory, request rate, counts
- **ELK Stack** — Centralized JSON logging with Logstash, Elasticsearch, Kibana
- **Vault** — Secrets management for DB credentials and app keys
- **Disaster Recovery** — Documented recovery procedures for 6 failure scenarios

## Architecture

```
Users → React Frontend → Flask Backend → MySQL
                              ↓
                    Prometheus → Grafana
                    Logstash → Elasticsearch → Kibana
                    Vault (Secrets)
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed diagrams.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Flask, SQLAlchemy |
| Database | MySQL 8.0 |
| Containerization | Docker, Docker Compose |
| CI/CD | Jenkins |
| Orchestration | Kubernetes |
| IaC | Terraform (AWS) |
| Monitoring | Prometheus, Grafana |
| Logging | ELK Stack |
| Secrets | HashiCorp Vault |

## Project Structure

```
AeroTitan/
├── frontend/                 # React + Vite + Tailwind
│   ├── src/
│   │   ├── pages/            # Dashboard, Shipments, Aircraft, Telemetry, Health
│   │   ├── components/       # Navbar
│   │   ├── api.js            # API client
│   │   └── App.jsx
│   ├── Dockerfile
│   └── nginx.conf
├── backend/                  # Flask REST API
│   ├── app.py                # Main application + routes
│   ├── models.py             # SQLAlchemy models
│   ├── config.py             # Configuration
│   ├── logger.py             # ELK JSON logging
│   ├── vault_integration.py  # Vault secrets example
│   ├── test_app.py           # Unit tests
│   └── Dockerfile
├── database/
│   └── init.sql              # MySQL schema + seed data
├── kubernetes/               # K8s manifests
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secrets.yaml
│   ├── *-deployment.yaml
│   ├── *-service.yaml
│   └── backend-hpa.yaml
├── terraform/                # AWS infrastructure
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
├── monitoring/
│   ├── prometheus.yml
│   └── GRAFANA_SETUP.md
├── logging/
│   ├── logstash.conf
│   ├── ELASTICSEARCH_NOTES.md
│   └── KIBANA_SETUP.md
├── vault/
│   └── VAULT_SETUP.md
├── docs/
│   ├── ARCHITECTURE.md
│   └── DISASTER_RECOVERY.md
├── docker-compose.yml
├── Jenkinsfile
└── README.md
```

## Quick Start

### Prerequisites

- Docker and Docker Compose
- (Optional) Node.js 20+ and Python 3.11+ for local development

### Run with Docker Compose

```bash
# Clone and start all services
git clone <repository-url>
cd AeroTitan
docker-compose up --build
```

### Access Points

| Service | URL | Credentials |
|---|---|---|
| Frontend | http://localhost:3000 | — |
| Backend API | http://localhost:5000 | — |
| API Health | http://localhost:5000/api/health | — |
| Metrics | http://localhost:5000/metrics | — |
| Prometheus | http://localhost:9090 | — |
| Grafana | http://localhost:3001 | admin / admin |
| Kibana | http://localhost:5601 | — |
| Elasticsearch | http://localhost:9200 | — |
| Vault | http://localhost:8200 | Token: dev-root-token |

## Local Development (Without Docker)

### Backend

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env
# Start MySQL locally or use Docker for MySQL only
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:3000
```

## API Endpoints

### Shipments
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/shipments` | List all shipments |
| GET | `/api/shipments/:id` | Get shipment by ID |
| POST | `/api/shipments` | Create shipment |
| PUT | `/api/shipments/:id` | Update shipment |
| DELETE | `/api/shipments/:id` | Delete shipment |

### Aircraft
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/aircraft` | List all aircraft |
| GET | `/api/aircraft/:id` | Get aircraft by ID |
| POST | `/api/aircraft` | Create aircraft |
| PUT | `/api/aircraft/:id` | Update aircraft |
| DELETE | `/api/aircraft/:id` | Delete aircraft |

### Other
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/telemetry` | Mock telemetry data |
| GET | `/api/system-health` | System health dashboard |
| GET | `/api/health` | Health check |
| GET | `/metrics` | Prometheus metrics |
| POST | `/api/login` | Login event (logging demo) |

## Docker Setup

Three Dockerfiles containerize the application:

- `frontend/Dockerfile` — Multi-stage build (Node build → Nginx serve)
- `backend/Dockerfile` — Python 3.11 with Gunicorn
- `docker-compose.yml` — Orchestrates all 10 services

```bash
docker-compose up --build        # Start all services
docker-compose down              # Stop all services
docker-compose logs backend      # View backend logs
docker-compose ps                # Check service status
```

## Jenkins Setup

The `Jenkinsfile` defines a 7-stage CI/CD pipeline:

1. **Git Checkout** — Pull source code
2. **Build Frontend** — `npm install && npm run build`
3. **Build Backend** — Install Python dependencies
4. **Run Tests** — `pytest test_app.py`
5. **Build Docker Images** — Build frontend and backend images
6. **Push Images** — Push to Docker registry (mock)
7. **Deploy to Kubernetes** — Apply all K8s manifests

```bash
# Create Jenkins pipeline job pointing to the Jenkinsfile
# Ensure kubectl is configured on the Jenkins agent
```

## Terraform Setup

Provisions AWS infrastructure:

- VPC with DNS support
- Public subnet with internet gateway
- Security group (SSH, HTTP, HTTPS, K8s API)
- EC2 instance (Ubuntu 22.04) with Docker pre-installed

```bash
cd terraform
terraform init
terraform plan
terraform apply

# View outputs
terraform output ec2_public_ip
```

## Kubernetes Setup

Deploy to a Kubernetes cluster:

```bash
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/configmap.yaml
kubectl apply -f kubernetes/secrets.yaml
kubectl apply -f kubernetes/mysql-deployment.yaml
kubectl apply -f kubernetes/mysql-service.yaml
kubectl apply -f kubernetes/backend-deployment.yaml
kubectl apply -f kubernetes/backend-service.yaml
kubectl apply -f kubernetes/frontend-deployment.yaml
kubectl apply -f kubernetes/frontend-service.yaml
kubectl apply -f kubernetes/backend-hpa.yaml

# Verify
kubectl get all -n aerotitan
```

Frontend accessible via NodePort 30080.

## Monitoring Setup

### Prometheus
- Scrapes `backend:5000/metrics` every 10 seconds
- Monitors: API requests, CPU, memory, app health, shipment/aircraft counts

### Grafana
See [monitoring/GRAFANA_SETUP.md](monitoring/GRAFANA_SETUP.md) for dashboard setup instructions.

## Logging Setup

Backend outputs structured JSON logs for ELK ingestion.

See:
- [logging/ELASTICSEARCH_NOTES.md](logging/ELASTICSEARCH_NOTES.md)
- [logging/KIBANA_SETUP.md](logging/KIBANA_SETUP.md)

### Logged Events
- Shipment Created / Updated / Deleted
- Aircraft Created / Updated / Deleted
- Login Events
- Application Errors

## Vault Setup

Secrets are managed via HashiCorp Vault and injected as environment variables.

See [vault/VAULT_SETUP.md](vault/VAULT_SETUP.md) for full integration guide.

```bash
export VAULT_ADDR=http://localhost:8200
export VAULT_TOKEN=dev-root-token
vault kv put secret/aerotitan DB_HOST=mysql DB_USER=aerotitan DB_PASSWORD=aerotitan_pass SECRET_KEY=my-secret
```

## Disaster Recovery

Documented procedures for 6 failure scenarios:

1. Backend Failure
2. Database Failure
3. Kubernetes Pod Failure
4. EC2 Failure
5. Traffic Surge
6. Region Outage

See [docs/DISASTER_RECOVERY.md](docs/DISASTER_RECOVERY.md).

## Running Tests

```bash
cd backend
pip install -r requirements.txt -r requirements-dev.txt
pytest test_app.py -v
```

## Screenshots

> Add screenshots of the application dashboards here after running the project.

| Dashboard | Description |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | Main cargo management dashboard |
| ![Shipments](docs/screenshots/shipments.png) | Shipment CRUD management |
| ![Aircraft](docs/screenshots/aircraft.png) | Aircraft fleet management |
| ![Telemetry](docs/screenshots/telemetry.png) | Mock telemetry dashboard |
| ![Health](docs/screenshots/health.png) | System health monitoring |
| ![Grafana](docs/screenshots/grafana.png) | Grafana metrics dashboard |
| ![Kibana](docs/screenshots/kibana.png) | Kibana log analysis |

## License

Academic project for educational purposes.
