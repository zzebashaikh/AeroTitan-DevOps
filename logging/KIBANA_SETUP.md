# Kibana Dashboard Setup for AeroTitan

## Prerequisites

1. Elasticsearch running at http://localhost:9200
2. Kibana running at http://localhost:5601
3. Backend generating JSON logs

## Step 1: Create Index Pattern

1. Open Kibana at http://localhost:5601
2. Navigate to **Management → Stack Management → Index Patterns**
3. Click **Create index pattern**
4. Enter pattern: `aerotitan-logs-*`
5. Select time field: `timestamp`
6. Click **Create index pattern**

## Step 2: Discover Logs

1. Navigate to **Analytics → Discover**
2. Select the `aerotitan-logs-*` index pattern
3. Use filters to view specific events:
   - `event_type: "shipment_created"`
   - `event_type: "application_error"`
   - `tags: "login"`

## Step 3: Create Visualizations

### Shipment Events Over Time

1. **Visualize → Create visualization → Line**
2. Index: `aerotitan-logs-*`
3. Y-axis: Count
4. X-axis: Date Histogram on `timestamp`
5. Split series: Terms on `event_type`
6. Filter: `event_type: (shipment_created OR shipment_updated OR shipment_deleted)`

### Aircraft Events

1. **Visualize → Create visualization → Pie**
2. Index: `aerotitan-logs-*`
3. Slice: Terms on `event_type`
4. Filter: `event_type: (aircraft_created OR aircraft_updated OR aircraft_deleted)`

### Error Log Panel

1. **Visualize → Create visualization → Data table**
2. Index: `aerotitan-logs-*`
3. Rows: Terms on `message`
4. Filter: `event_type: "application_error"`

### Login Events

1. **Visualize → Create visualization → Metric**
2. Index: `aerotitan-logs-*`
3. Metric: Count
4. Filter: `event_type: "login"`

## Step 4: Create Dashboard

1. Navigate to **Analytics → Dashboard**
2. Click **Create dashboard**
3. Add visualizations:
   - Shipment Events Over Time
   - Aircraft Events Pie Chart
   - Error Log Table
   - Login Events Counter
4. Save as **AeroTitan Operations Dashboard**

## Step 5: Generate Sample Data

Trigger events by using the application:

```bash
# Create a shipment (generates shipment_created log)
curl -X POST http://localhost:5000/api/shipments \
  -H "Content-Type: application/json" \
  -d '{"shipment_id":"SHP-TEST","origin":"JFK","destination":"LHR","weight":500}'

# Login event
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin"}'
```

## Useful KQL Queries

```
event_type: "shipment_created"
event_type: "application_error" and level: "ERROR"
service: "aerotitan-backend"
tags: "auth"
```
