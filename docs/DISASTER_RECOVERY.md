# AeroTitan Disaster Recovery Procedures

## Overview

This document outlines recovery procedures for common failure scenarios in the AeroTitan platform. All procedures are designed for the academic DevOps project infrastructure.

---

## 1. Backend Failure

### Symptoms
- API returns 502/503 errors
- Health endpoint `/api/health` unreachable
- Frontend shows "Backend Status: unhealthy"

### Recovery Procedure

1. **Check pod/container status:**
   ```bash
   docker ps | grep backend
   # OR for Kubernetes:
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
   curl http://localhost:5000/api/health
   ```

### RTO: ~2 minutes | RPO: 0 (stateless service)

---

## 2. Database Failure

### Symptoms
- API returns database connection errors
- Health check shows `database: unhealthy`
- CRUD operations fail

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

4. **Re-initialize if needed:**
   ```bash
   docker exec aerotitan-backend python -c "from app import init_db; init_db()"
   ```

### RTO: ~5 minutes | RPO: Depends on backup frequency

### Prevention
- Schedule daily MySQL dumps: `mysqldump aerotitan_db > backup.sql`
- Use persistent volumes in Kubernetes

---

## 3. Kubernetes Pod Failure

### Symptoms
- Pod in CrashLoopBackOff or Error state
- Reduced replica count
- HPA not scaling properly

### Recovery Procedure

1. **Identify failed pods:**
   ```bash
   kubectl get pods -n aerotitan
   kubectl describe pod <pod-name> -n aerotitan
   ```

2. **Check events:**
   ```bash
   kubectl get events -n aerotitan --sort-by='.lastTimestamp'
   ```

3. **Delete and recreate pod:**
   ```bash
   kubectl delete pod <pod-name> -n aerotitan
   ```

4. **Verify HPA scaling:**
   ```bash
   kubectl get hpa -n aerotitan
   ```

### RTO: ~1 minute (Kubernetes auto-recovery) | RPO: 0

---

## 4. EC2 Failure

### Symptoms
- EC2 instance unreachable via SSH
- All services on the instance are down
- Terraform state shows instance as terminated

### Recovery Procedure

1. **Check instance status in AWS Console or CLI:**
   ```bash
   aws ec2 describe-instances --filters "Name=tag:Project,Values=aerotitan"
   ```

2. **Recreate infrastructure with Terraform:**
   ```bash
   cd terraform
   terraform plan
   terraform apply
   ```

3. **Re-deploy application:**
   ```bash
   ssh ubuntu@<new-ec2-ip>
   git clone <repo-url>
   cd AeroTitan
   docker-compose up -d --build
   ```

4. **Restore database from backup if needed**

### RTO: ~15 minutes | RPO: Depends on backup schedule

---

## 5. Traffic Surge

### Symptoms
- High CPU/memory usage
- Increased response latency
- 503 errors under load

### Recovery Procedure

1. **Monitor metrics:**
   ```bash
   curl http://localhost:5000/metrics | grep aerotitan
   # Check Grafana dashboards
   ```

2. **Kubernetes HPA auto-scales backend:**
   ```bash
   kubectl get hpa backend-hpa -n aerotitan -w
   ```

3. **Manual scale if needed:**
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

## 6. Region Outage

### Symptoms
- Entire AWS region unavailable
- All EC2, networking, and services unreachable
- DNS resolution fails for region-specific endpoints

### Recovery Procedure

1. **Activate DR plan in alternate region:**
   ```bash
   cd terraform
   terraform apply -var="aws_region=us-west-2" -var="availability_zone=us-west-2a"
   ```

2. **Update DNS/load balancer to point to new region**

3. **Restore database from cross-region backup:**
   ```bash
   # Restore from S3 backup
   aws s3 cp s3://aerotitan-backups/latest.sql .
   mysql -u root -p aerotitan_db < latest.sql
   ```

4. **Deploy application stack:**
   ```bash
   docker-compose up -d --build
   kubectl apply -f kubernetes/
   ```

5. **Verify all services:**
   ```bash
   curl http://<new-endpoint>/api/health
   curl http://<new-endpoint>/api/system-health
   ```

### RTO: ~30-60 minutes | RPO: Up to 24 hours (daily backups)

---

## Recovery Testing Checklist

- [ ] Backend restart test
- [ ] Database restart and restore test
- [ ] Kubernetes pod deletion test
- [ ] HPA scaling test under load
- [ ] Terraform destroy and recreate test
- [ ] Backup and restore verification

## Contact Escalation

| Level | Role | Action |
|---|---|---|
| L1 | On-call Engineer | Restart services, check logs |
| L2 | DevOps Lead | Scale infrastructure, restore backups |
| L3 | Cloud Architect | Region failover, Terraform rebuild |
