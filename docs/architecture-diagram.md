# AeroTitan — Architecture Diagram

This document describes the high-level system architecture for the AeroTitan DevOps project.

---

## Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER / BROWSER                       │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              REACT FRONTEND (Vite + Tailwind CSS)            │
│  ┌───────────┐ ┌───────────┐ ┌──────────┐ ┌─────────────┐ │
│  │ Dashboard │ │ Shipments │ │ Aircraft │ │  Telemetry  │ │
│  └───────────┘ └───────────┘ └──────────┘ └─────────────┘ │
│                    System Health Page                        │
│         Dev: localhost:3000  |  Docker: localhost:3002       │
└─────────────────────────────┬───────────────────────────────┘
                              │ REST API (JSON)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  FLASK BACKEND (Python)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐ │
│  │ CRUD API │ │ /metrics │ │ Logging  │ │ Health Checks │ │
│  └──────────┘ └──────────┘ └──────────┘ └───────────────┘ │
│    Container: port 5000  |  Host (macOS): port 15000        │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               ▼                              ▼
┌──────────────────────────┐    ┌─────────────────────────────┐
│     MySQL 8.0 DATABASE   │    │    OBSERVABILITY STACK      │
│  ┌──────────┐ ┌────────┐ │    │                             │
│  │shipments │ │aircraft│ │    │  Prometheus  ──►  Grafana   │
│  └──────────┘ └────────┘ │    │  (9090)           (3001)    │
│       Port 3306 (internal)│    │                             │
└──────────────────────────┘    │  Logstash ──► Elasticsearch  │
                                │    (5044)        (9200)      │
                                │                    │          │
                                │                    ▼          │
                                │                 Kibana        │
                                │                 (5601)        │
                                └─────────────────────────────┘
                                              │
                                              ▼
                                ┌─────────────────────────────┐
                                │     HashiCorp VAULT         │
                                │  DB_HOST, DB_USER,          │
                                │  DB_PASSWORD, SECRET_KEY    │
                                │         Port 8200           │
                                └─────────────────────────────┘
```

---

## Simplified Flow

```
User
  ↓
React Frontend
  ↓
Flask API
  ↓
MySQL
```

---

## Infrastructure Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                         │
│           React  +  Flask  +  MySQL                          │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  CONTAINERIZATION LAYER                      │
│                  Docker + Docker Compose                     │
│     (10 services on aerotitan-network bridge)                │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  ORCHESTRATION LAYER                         │
│              Kubernetes (Deployments, Services, HPA)         │
│              ConfigMaps + Secrets (namespace: aerotitan)     │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  INFRASTRUCTURE LAYER                        │
│         Terraform ──► AWS (VPC, Subnet, SG, EC2)           │
└─────────────────────────────────────────────────────────────┘
```

---

## Cross-Cutting Concerns

```
                    ┌──────────────┐
                    │   Prometheus  │──────► Grafana
                    │   (Metrics)   │        (Dashboards)
                    └──────┬───────┘
                           │ scrapes /metrics
                           ▼
                    ┌──────────────┐
                    │ Flask Backend │
                    └──────┬───────┘
                           │ JSON logs
                           ▼
                    ┌──────────────┐
                    │  ELK Stack   │
                    │ E + L + K    │
                    └──────────────┘

                    ┌──────────────┐
                    │    Vault     │──► env vars ──► Backend
                    │  (Secrets)   │
                    └──────────────┘
```

---

## Component Reference

| Component | Technology | Port | Purpose |
|---|---|---|---|
| Frontend | React + Vite + Tailwind | 3000 (dev) / 3002 (Docker) | User interface |
| Backend | Flask + SQLAlchemy | 5000 (container) / 15000 (host) | REST API |
| Database | MySQL 8.0 | 3306 (internal) | Data persistence |
| Prometheus | Prometheus 2.x | 9090 | Metrics collection |
| Grafana | Grafana 11.x | 3001 | Metrics visualization |
| Elasticsearch | ES 8.x | 9200 | Log storage |
| Logstash | Logstash 8.x | 5044 | Log processing |
| Kibana | Kibana 8.x | 5601 | Log visualization |
| Vault | HashiCorp Vault 1.17 | 8200 | Secrets management |

---

## Network Flow

1. User opens the React frontend in a browser.
2. Frontend sends REST requests to the Flask API (proxied via Vite in dev, nginx in Docker).
3. Backend queries MySQL for shipment and aircraft data.
4. Backend exposes `/metrics` for Prometheus scraping.
5. Backend emits structured JSON logs consumed by Logstash.
6. Secrets are loaded from Vault-backed environment variables at startup.

---

See also: [ARCHITECTURE.md](ARCHITECTURE.md) | [deployment-diagram.md](deployment-diagram.md)
