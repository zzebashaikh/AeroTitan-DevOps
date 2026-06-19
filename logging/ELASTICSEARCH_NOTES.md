# ELK Stack Configuration Notes for AeroTitan

## Architecture

```
Flask Backend (JSON logs to stdout)
        ↓
    Logstash (port 5044)
        ↓
  Elasticsearch (port 9200)
        ↓
    Kibana (port 5601)
```

## Elasticsearch Configuration

The docker-compose setup uses Elasticsearch 8.x in single-node mode with security disabled for academic demonstration.

### Key Settings

- `discovery.type=single-node` — Single node cluster for development
- `xpack.security.enabled=false` — Simplified setup for student project
- `ES_JAVA_OPTS=-Xms512m -Xmx512m` — Memory allocation

### Production Notes

In production, enable:
- X-Pack security with TLS
- Index lifecycle management (ILM)
- Snapshot backups to S3

## Logged Events

| Event Type | Description | Tag |
|---|---|---|
| shipment_created | New shipment created | shipment, create |
| shipment_updated | Shipment modified | shipment, update |
| shipment_deleted | Shipment removed | shipment, delete |
| aircraft_created | New aircraft added | aircraft, create |
| aircraft_updated | Aircraft modified | aircraft, update |
| aircraft_deleted | Aircraft removed | aircraft, delete |
| login | User login event | auth, login |
| application_error | Application errors | error |

## Log Format

Backend logs are JSON formatted:

```json
{
  "timestamp": "2026-06-19T12:00:00+00:00",
  "level": "INFO",
  "service": "aerotitan-backend",
  "message": "Shipment created: SHP-001",
  "event_type": "shipment_created",
  "module": "app",
  "details": { "shipment_id": "SHP-001", "origin": "JFK" }
}
```

## Verification

```bash
# Check Elasticsearch health
curl http://localhost:9200/_cluster/health

# Search logs
curl http://localhost:9200/aerotitan-logs-*/_search?pretty

# View backend logs (docker)
docker logs aerotitan-backend
```

## Index Pattern

Logs are stored in daily indices: `aerotitan-logs-YYYY.MM.DD`
