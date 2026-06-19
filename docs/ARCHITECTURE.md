# AeroTitan Architecture Documentation

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USERS / BROWSERS                        │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    REACT FRONTEND (Vite + Tailwind)              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │Dashboard │ │Shipments │ │ Aircraft │ │Telemetry / Health│  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │
└─────────────────────────────┬───────────────────────────────────┘
                              │ REST API
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FLASK BACKEND (Python)                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐  │
│  │ CRUD API │ │ /metrics │ │ Logging  │ │ Health Checks    │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘  │
└──────────────┬──────────────┴──────────────┬────────────────────┘
               │                              │
               ▼                              ▼
┌──────────────────────────┐    ┌────────────────────────────────┐
│     MySQL DATABASE       │    │     OBSERVABILITY STACK        │
│  ┌─────────┐ ┌────────┐  │    │  Prometheus → Grafana          │
│  │shipments│ │aircraft│  │    │  Logstash → Elasticsearch      │
│  └─────────┘ └────────┘  │    │           → Kibana             │
└──────────────────────────┘    └────────────────────────────────┘
                                              │
                                              ▼
                                ┌────────────────────────────────┐
                                │     HashiCorp VAULT            │
                                │  DB_HOST, DB_USER,             │
                                │  DB_PASSWORD, SECRET_KEY       │
                                └────────────────────────────────┘
```

## Infrastructure Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                          │
│              React Frontend  +  Flask Backend  +  MySQL         │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     CONTAINERIZATION LAYER                       │
│                         Docker + Docker Compose                  │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATION LAYER                           │
│              Kubernetes (Deployments, Services, HPA)             │
│              ConfigMaps + Secrets                                │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE LAYER                          │
│              Terraform → AWS (VPC, Subnet, SG, EC2)            │
└─────────────────────────────────────────────────────────────────┘
```

## Deployment Pipeline

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────────┐
│Developer │───▶│  GitHub  │───▶│ Jenkins  │───▶│ Build & Test │
└──────────┘    └──────────┘    └──────────┘    └──────┬───────┘
                                                        │
                       ┌────────────────────────────────┘
                       ▼
              ┌────────────────┐    ┌──────────────────┐
              │  Docker Build  │───▶│  Push Images     │
              └────────────────┘    └────────┬─────────┘
                                             │
                                             ▼
                                    ┌──────────────────┐
                                    │ K8s Deployment   │
                                    └────────┬─────────┘
                                             │
                       ┌─────────────────────┼─────────────────────┐
                       ▼                     ▼                     ▼
              ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
              │ Prometheus   │    │ ELK Stack    │    │ Vault        │
              │ + Grafana    │    │ Logging      │    │ Secrets      │
              └──────────────┘    └──────────────┘    └──────────────┘
```

## Component Details

| Component | Technology | Port | Purpose |
|---|---|---|---|
| Frontend | React + Vite + Tailwind | 3000 | User interface |
| Backend | Flask + SQLAlchemy | 5000 | REST API |
| Database | MySQL 8.0 | 3306 | Data persistence |
| Prometheus | Prometheus 2.x | 9090 | Metrics collection |
| Grafana | Grafana 11.x | 3001 | Metrics visualization |
| Elasticsearch | ES 8.x | 9200 | Log storage |
| Logstash | Logstash 8.x | 5044 | Log processing |
| Kibana | Kibana 8.x | 5601 | Log visualization |
| Vault | HashiCorp Vault | 8200 | Secrets management |

## Network Flow

1. User accesses React frontend on port 3000
2. Frontend makes API calls to Flask backend (proxied via nginx)
3. Backend queries MySQL for data operations
4. Backend exposes `/metrics` for Prometheus scraping
5. Backend outputs JSON logs consumed by Logstash
6. Secrets loaded from Vault/environment variables

## Security Architecture

- Secrets stored in Vault, injected as environment variables
- Kubernetes Secrets for cluster deployments
- Security groups restrict EC2 access (SSH, HTTP, HTTPS)
- No hardcoded credentials in source code
- CORS enabled for frontend-backend communication
