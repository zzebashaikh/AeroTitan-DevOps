# Grafana Dashboard Setup for AeroTitan

## Prerequisites

1. Prometheus running and scraping `backend:5000/metrics`
2. Grafana accessible at http://localhost:3001 (docker-compose)
3. Default credentials: admin / admin

## Add Prometheus Data Source

1. Open Grafana → Configuration → Data Sources
2. Click "Add data source"
3. Select "Prometheus"
4. Set URL to `http://prometheus:9090` (inside Docker network) or `http://localhost:9090`
5. Click "Save & Test"

## Dashboard Panels

Create a new dashboard with the following panels:

### 1. CPU Usage

- **Query:** `aerotitan_cpu_usage_percent`
- **Visualization:** Gauge
- **Unit:** Percent (0-100)
- **Thresholds:** Green < 60, Yellow 60-80, Red > 80

### 2. Memory Usage

- **Query:** `aerotitan_memory_usage_percent`
- **Visualization:** Gauge
- **Unit:** Percent (0-100)

### 3. Request Rate

- **Query:** `rate(aerotitan_http_requests_total[5m])`
- **Visualization:** Time series graph
- **Legend:** `{{method}} {{endpoint}}`

### 4. Request Latency

- **Query:** `histogram_quantile(0.95, rate(aerotitan_http_request_duration_seconds_bucket[5m]))`
- **Visualization:** Time series graph
- **Unit:** seconds

### 5. Shipment Count

- **Query:** `aerotitan_shipments_total`
- **Visualization:** Stat panel
- **Unit:** none

### 6. Aircraft Count

- **Query:** `aerotitan_aircraft_total`
- **Visualization:** Stat panel
- **Unit:** none

### 7. Application Health

- **Query:** `aerotitan_app_health`
- **Visualization:** Stat panel
- **Mappings:** 0 = Unhealthy (red), 1 = Healthy (green)

## Import Dashboard JSON (Optional)

You can create panels manually or import a JSON dashboard:

1. Dashboard → New → Import
2. Paste the panel queries above
3. Save dashboard as "AeroTitan Operations"

## Alerting (Optional)

Create alert rules for:

- CPU usage > 80% for 5 minutes
- Memory usage > 85% for 5 minutes
- Application health = 0 for 1 minute
- Request error rate > 5%

## Verification

```bash
# Check metrics endpoint
curl http://localhost:5000/metrics

# Verify Prometheus targets
open http://localhost:9090/targets
```
