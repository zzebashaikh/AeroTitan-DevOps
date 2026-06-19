# AeroTitan — Demonstration Screenshots

This document lists all required demonstration screenshots for university submission and viva evaluation. Place captured images in the `docs/screenshots/` directory using the filenames below.

---

## How to Capture Screenshots

1. Start the full stack: `docker-compose up --build`
2. Wait for all services to be healthy: `docker-compose ps`
3. Open each URL in a browser and capture a full-window screenshot
4. Save images to `docs/screenshots/` with the filenames listed below

### Service URLs

| Service | URL |
|---|---|
| Frontend (Docker) | http://localhost:3002 |
| Frontend (Dev) | http://localhost:3000 |
| Backend API | http://localhost:15000/api/health |
| Grafana | http://localhost:3001 (admin / admin) |
| Prometheus | http://localhost:9090 |
| Kibana | http://localhost:5601 |
| Jenkins | http://localhost:8080 (if running locally) |

---

## Application Screenshots

### 1. Dashboard

**Filename:** `docs/screenshots/dashboard.png`

**What to show:** Main cargo management dashboard with shipment/aircraft summary cards and charts.

![Dashboard Placeholder](screenshots/dashboard.png)

> **Placeholder** — Replace with screenshot of the Dashboard page showing summary statistics and charts.

---

### 2. Shipments Page

**Filename:** `docs/screenshots/shipments.png`

**What to show:** Shipment list with CRUD operations (create, edit, delete).

![Shipments Placeholder](screenshots/shipments.png)

> **Placeholder** — Replace with screenshot of the Shipments management page with sample data.

---

### 3. Aircraft Page

**Filename:** `docs/screenshots/aircraft.png`

**What to show:** Aircraft fleet list with status indicators and CRUD forms.

![Aircraft Placeholder](screenshots/aircraft.png)

> **Placeholder** — Replace with screenshot of the Aircraft management page.

---

### 4. Telemetry Page

**Filename:** `docs/screenshots/telemetry.png`

**What to show:** Mock telemetry dashboard with fuel, altitude, speed, and engine health metrics.

![Telemetry Placeholder](screenshots/telemetry.png)

> **Placeholder** — Replace with screenshot of the Telemetry page with live mock data.

---

### 5. System Health Page

**Filename:** `docs/screenshots/health.png`

**What to show:** System health dashboard showing backend, database, and resource status.

![Health Placeholder](screenshots/health.png)

> **Placeholder** — Replace with screenshot of the System Health page.

---

## DevOps Screenshots

### 6. Grafana Dashboard

**Filename:** `docs/screenshots/grafana.png`

**What to show:** Grafana dashboard with CPU, memory, request rate, and entity count panels connected to Prometheus.

![Grafana Placeholder](screenshots/grafana.png)

> **Placeholder** — Replace with screenshot of Grafana showing AeroTitan metrics panels. Setup guide: `monitoring/GRAFANA_SETUP.md`.

---

### 7. Prometheus

**Filename:** `docs/screenshots/prometheus.png`

**What to show:** Prometheus targets page showing `backend:5000` as UP, or the metrics explorer with `aerotitan_*` metrics.

![Prometheus Placeholder](screenshots/prometheus.png)

> **Placeholder** — Replace with screenshot of Prometheus at http://localhost:9090 showing healthy scrape targets.

---

### 8. Kibana

**Filename:** `docs/screenshots/kibana.png`

**What to show:** Kibana Discover view with AeroTitan JSON log entries (shipment created, login events, etc.).

![Kibana Placeholder](screenshots/kibana.png)

> **Placeholder** — Replace with screenshot of Kibana log search results. Setup guide: `logging/KIBANA_SETUP.md`.

---

### 9. Jenkins Pipeline

**Filename:** `docs/screenshots/jenkins.png`

**What to show:** Jenkins pipeline job showing all 7 stages completed successfully (Checkout → Build → Test → Docker → Push → Deploy).

![Jenkins Placeholder](screenshots/jenkins.png)

> **Placeholder** — Replace with screenshot of Jenkins pipeline run with green stages. Pipeline file: `Jenkinsfile`.

---

### 10. Docker Containers

**Filename:** `docs/screenshots/docker.png`

**What to show:** Terminal output of `docker-compose ps` showing all 10 AeroTitan containers running.

![Docker Placeholder](screenshots/docker.png)

> **Placeholder** — Replace with screenshot of `docker-compose ps` or Docker Desktop showing running containers.

**Expected containers:**

- aerotitan-mysql
- aerotitan-backend
- aerotitan-frontend
- aerotitan-prometheus
- aerotitan-grafana
- aerotitan-elasticsearch
- aerotitan-logstash
- aerotitan-kibana
- aerotitan-vault

---

### 11. Kubernetes Pods

**Filename:** `docs/screenshots/kubernetes.png`

**What to show:** Terminal output of `kubectl get pods -n aerotitan` showing all pods in Running state.

![Kubernetes Placeholder](screenshots/kubernetes.png)

> **Placeholder** — Replace with screenshot of `kubectl get all -n aerotitan` showing deployments, services, and HPA.

---

## Screenshot Checklist

| # | Screenshot | Filename | Status |
|---|---|---|---|
| 1 | Dashboard | `dashboard.png` | ⬜ Pending |
| 2 | Shipments Page | `shipments.png` | ⬜ Pending |
| 3 | Aircraft Page | `aircraft.png` | ⬜ Pending |
| 4 | Telemetry Page | `telemetry.png` | ⬜ Pending |
| 5 | Grafana Dashboard | `grafana.png` | ⬜ Pending |
| 6 | Prometheus | `prometheus.png` | ⬜ Pending |
| 7 | Kibana | `kibana.png` | ⬜ Pending |
| 8 | Jenkins Pipeline | `jenkins.png` | ⬜ Pending |
| 9 | Docker Containers | `docker.png` | ⬜ Pending |
| 10 | Kubernetes Pods | `kubernetes.png` | ⬜ Pending |
| 11 | System Health | `health.png` | ⬜ Pending |

Mark each item ✅ after capturing and saving the image.

---

See also: [final-submission-checklist.md](final-submission-checklist.md)
