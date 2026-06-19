import os

os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["TESTING"] = "1"

import pytest
from app import app, db
from models import Aircraft, Shipment


@pytest.fixture
def client():
  app.config.update({"TESTING": True})
  with app.app_context():
    db.create_all()
    yield app.test_client()
    db.session.remove()
    db.drop_all()


def test_health_endpoint(client):
  response = client.get("/api/health")
  assert response.status_code == 200
  data = response.get_json()
  assert data["backend"] == "healthy"


def test_create_shipment(client):
  response = client.post("/api/shipments", json={
    "shipment_id": "SHP-TEST",
    "origin": "JFK",
    "destination": "LHR",
    "weight": 500.0,
    "status": "Pending",
  })
  assert response.status_code == 201
  data = response.get_json()
  assert data["shipment_id"] == "SHP-TEST"


def test_get_shipments(client):
  client.post("/api/shipments", json={
    "shipment_id": "SHP-001",
    "origin": "JFK",
    "destination": "LHR",
    "weight": 500.0,
  })
  response = client.get("/api/shipments")
  assert response.status_code == 200
  assert len(response.get_json()) >= 1


def test_create_aircraft(client):
  response = client.post("/api/aircraft", json={
    "aircraft_id": "AT-TEST",
    "aircraft_name": "Test Aircraft",
    "status": "Active",
  })
  assert response.status_code == 201
  data = response.get_json()
  assert data["aircraft_id"] == "AT-TEST"


def test_telemetry_endpoint(client):
  response = client.get("/api/telemetry?aircraft_id=AC-001")
  assert response.status_code == 200
  data = response.get_json()
  assert "fuel_level" in data
  assert "altitude" in data
  assert data["altitude"] >= 25000
  assert data["engine_health"] in ("Good", "Warning", "Critical")


def test_dashboard_endpoint(client):
  from app import init_db
  init_db()
  response = client.get("/api/dashboard")
  assert response.status_code == 200
  data = response.get_json()
  assert data["total_shipments"] == 20
  assert data["total_cargo_weight"] > 0
  assert "shipments_by_status" in data
  assert "daily_cargo_volume" in data


def test_shipment_cargo_weight_alias(client):
  response = client.post("/api/shipments", json={
    "shipment_id": "AT-TEST-W",
    "origin": "JFK",
    "destination": "LHR",
    "cargo_weight": 5000.0,
    "status": "Pending",
  })
  assert response.status_code == 201
  data = response.get_json()
  assert data["cargo_weight"] == 5000.0
  assert data["weight"] == 5000.0


def test_metrics_endpoint(client):
  response = client.get("/metrics")
  assert response.status_code == 200
  assert b"aerotitan_http_requests_total" in response.data
