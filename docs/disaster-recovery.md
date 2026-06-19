# AeroTitan — Disaster Recovery Plan

This document defines recovery procedures for six critical failure scenarios in the AeroTitan platform. Procedures apply to both Docker Compose (local/academic) and Kubernetes (cluster) deployments.

---

## Recovery Objectives

| Metric | Target |
|---|---|
| **RTO** (Recovery Time Objective) | 1–60 minutes depending on scenario |
| **RPO** (Recovery Point Objective) | 0 for stateless services; up to 24h for database (daily backups) |

---

## 1. Backend Failure

### Symptoms

- API returns 502/503 errors
- Health endpoint `/api/health` unreachable
- Frontend shows "Backend Status: unhealthy"
- Prometheus `aerotitan_app_health` gauge drops to 0

### Recovery Procedure

1. **Check container/pod status:**
   ```bash
   docker ps | grep backend
   # OR Kubernetes:
   kubectl get pods -n aerotitan -l app=backend
   ```

2. **View logs:**
   ```bash
   docker logs aerotitan-backend --tail 100
   kubectl logs -n aerotitan deployment/backend-deployment
   ```

3. **Restart backend:**
   ```bash
   docker-compose restart backend
   # OR Kubernetes:
   kubectl rollout restart deployment/backend-deployment -n aerotitan
   ```

4. **Verify recovery:**
   ```bash
   curl http://localhost:15000/api/health
   ```

### RTO: ~2 minutes | RPO: 0 (stateless service)

---

## 2. Database Failure

### Symptoms

- API returns database connection errors
- Health check shows `database: unhealthy`
- CRUD operations on shipments/aircraft fail
- Backend logs show `SQLAlchemyError`

### Recovery Procedure

1. **Check MySQL status:**
   ```bash
   docker ps | grep mysql
   kubectl get pods -n aerotitan -l app=mysql
   ```

2. **Restart MySQL:**
   ```bash
   docker-compose restart mysql
   kubectl rollout restart deployment/mysql-deployment -n aerotitan
   ```

3. **Restore from backup (if data lost):**
   ```bash
   docker exec -i aerotitan-mysql mysql -u root -proot_password aerotitan_db < backup.sql
   ```

4. **Re-initialize schema if needed:**
   ```bash
   docker exec aerotitan-backend python -c "from app import init_db; init_db()"
   ```

### Prevention

- Schedule daily MySQL dumps: `mysqldump aerotitan_db > backup.sql`
- Use persistent volumes in Kubernetes (`mysql-deployment.yaml`)

### RTO: ~5 minutes | RPO: Depends on backup frequency

---

## 3. Container Failure

### Symptoms

- Docker container exits or shows `Exited` status
- Kubernetes pod in `CrashLoopBackOff`, `Error`, or `OOMKilled` state
- Reduced replica count below desired
- Service intermittently unavailable

### Recovery Procedure

1. **Identify failed containers:**
   ```bash
   docker-compose ps
   docker inspect aerotitan-backend --format='{{.State.Status}}'
   # OR Kubernetes:
   kubectl get pods -n aerotitan
   kubectl describe pod <pod-name> -n aerotitan
   ```

2. **Check events and resource limits:**
   ```bash
   kubectl get events -n aerotitan --sort-by='.lastTimestamp'
   docker stats --no-stream
   ```

3. **Recreate failed container:**
   ```bash
   docker-compose up -d --force-recreate backend
   # OR Kubernetes (delete pod for auto-recreation):
   kubectl delete pod <pod-name> -n aerotitan
   ```

4. **Full stack rebuild if corruption suspected:**
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

### RTO: ~1 minute (K8s auto-recovery) | RPO: 0

---

## 4. Traffic Surge

### Symptoms

- High CPU/memory usage on backend pods
- Increased API response latency
- 503 errors under load
- HPA scaling events in Kubernetes

### Recovery Procedure

1. **Monitor metrics:**
   ```bash
   curl http://localhost:15000/metrics | grep aerotitan
   # Check Grafana dashboards at http://localhost:3001
   ```

2. **Kubernetes HPA auto-scales backend:**
   ```bash
   kubectl get hpa backend-hpa -n aerotitan -w
   ```

3. **Manual scale if HPA insufficient:**
   ```bash
   kubectl scale deployment/backend-deployment --replicas=5 -n aerotitan
   kubectl scale deployment/frontend-deployment --replicas=3 -n aerotitan
   ```

4. **Docker Compose manual scale:**
   ```bash
   docker-compose up -d --scale backend=3
   ```

### RTO: ~30 seconds (HPA) | RPO: 0

---

## 5. Region Failure

### Symptoms

- Entire AWS region unavailable
- EC2 instance unreachable via SSH
- All services on the instance are down
- DNS resolution fails for region-specific endpoints

### Recovery Procedure

1. **Activate DR plan in alternate region:**
   ```bash
   cd terraform
   terraform apply -var="aws_region=us-west-2" -var="availability_zone=us-west-2a"
   ```

2. **Provision new EC2 and deploy stack:**
   ```bash
   ssh ubuntu@<new-ec2-ip>
   git clone <repo-url>
   cd AeroTitan
   docker-compose up -d --build
   ```

3. **Restore database from cross-region backup:**
   ```bash
   aws s3 cp s3://aerotitan-backups/latest.sql .
   docker exec -i aerotitan-mysql mysql -u root -proot_password aerotitan_db < latest.sql
   ```

4. **Deploy to Kubernetes in new region:**
   ```bash
   kubectl apply -f kubernetes/
   ```

5. **Update DNS/load balancer to point to new region endpoint**

6. **Verify all services:**
   ```bash
   curl http://<new-endpoint>/api/health
   curl http://<new-endpoint>/api/system-health
   ```

### RTO: ~30–60 minutes | RPO: Up to 24 hours (daily backups)

---

## 6. API Failure

### Symptoms

- Specific API endpoints return 4xx/5xx errors while others work
- `/api/health` passes but CRUD endpoints fail
- Frontend shows partial data or error toasts
- Elevated error rate in `aerotitan_http_requests_total{status="500"}`

### Recovery Procedure

1. **Identify failing endpoints:**
   ```bash
   curl -v http://localhost:15000/api/shipments
   curl -v http://localhost:15000/api/aircraft
   curl -v http://localhost:15000/api/telemetry
   ```

2. **Check backend application logs:**
   ```bash
   docker logs aerotitan-backend --tail 200 | grep -i error
   # Search Kibana for "application_error" events
   ```

3. **Verify database connectivity:**
   ```bash
   curl http://localhost:15000/api/health
   # Confirm "database": "healthy"
   ```

4. **Restart backend to clear transient state:**
   ```bash
   docker-compose restart backend
   kubectl rollout restart deployment/backend-deployment -n aerotitan
   ```

5. **Rollback if caused by bad deployment:**
   ```bash
   kubectl rollout undo deployment/backend-deployment -n aerotitan
   # OR redeploy previous Docker image tag
   docker-compose up -d --build backend
   ```

6. **Verify all endpoints:**
   ```bash
   curl http://localhost:15000/api/shipments
   curl http://localhost:15000/api/aircraft
   curl http://localhost:15000/api/telemetry
   curl http://localhost:15000/api/system-health
   ```

### RTO: ~3 minutes | RPO: 0

---

## Recovery Testing Checklist

- [ ] Backend restart test
- [ ] Database restart and restore test
- [ ] Container deletion and auto-recovery test
- [ ] HPA scaling test under load
- [ ] API endpoint failure and rollback test
- [ ] Terraform destroy and recreate test
- [ ] Backup and restore verification

---

## Escalation Matrix

| Level | Role | Action |
|---|---|---|
| L1 | On-call Engineer | Restart services, check logs |
| L2 | DevOps Lead | Scale infrastructure, restore backups |
| L3 | Cloud Architect | Region failover, Terraform rebuild |

---

See also: [DISASTER_RECOVERY.md](DISASTER_RECOVERY.md) (extended procedures including EC2 failure)
