import time
from functools import wraps

import psutil
from flask import Flask, jsonify, request
from flask_cors import CORS
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Gauge, Histogram, generate_latest
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from config import Config
from logger import log_event, setup_logger
from models import Aircraft, Shipment, db
from seed_data import (
  DEMO_AIRCRAFT,
  DEMO_SHIPMENTS,
  LEGACY_AIRCRAFT_IDS,
  LEGACY_SHIPMENT_IDS,
)
from vault_integration import get_vault_status, load_secrets_from_vault

# Load secrets from Vault-backed environment variables
load_secrets_from_vault()

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
db.init_app(app)
logger = setup_logger()

# Prometheus metrics
REQUEST_COUNT = Counter(
  "aerotitan_http_requests_total",
  "Total HTTP requests",
  ["method", "endpoint", "status"],
)
REQUEST_LATENCY = Histogram(
  "aerotitan_http_request_duration_seconds",
  "HTTP request latency",
  ["method", "endpoint"],
)
SHIPMENT_COUNT = Gauge("aerotitan_shipments_total", "Total number of shipments")
AIRCRAFT_COUNT = Gauge("aerotitan_aircraft_total", "Total number of aircraft")
APP_HEALTH = Gauge("aerotitan_app_health", "Application health (1=healthy, 0=unhealthy)")
CPU_USAGE = Gauge("aerotitan_cpu_usage_percent", "CPU usage percentage")
MEMORY_USAGE = Gauge("aerotitan_memory_usage_percent", "Memory usage percentage")


def track_metrics(f):
  @wraps(f)
  def decorated(*args, **kwargs):
    start = time.time()
    response = f(*args, **kwargs)
    duration = time.time() - start
    endpoint = request.endpoint or "unknown"
    status = response[1] if isinstance(response, tuple) else response.status_code
    REQUEST_COUNT.labels(request.method, endpoint, status).inc()
    REQUEST_LATENCY.labels(request.method, endpoint).observe(duration)
    return response

  return decorated


def update_system_metrics():
  CPU_USAGE.set(psutil.cpu_percent(interval=None))
  MEMORY_USAGE.set(psutil.virtual_memory().percent)
  try:
    SHIPMENT_COUNT.set(Shipment.query.count())
    AIRCRAFT_COUNT.set(Aircraft.query.count())
    APP_HEALTH.set(1)
  except SQLAlchemyError:
    APP_HEALTH.set(0)


@app.before_request
def before_request():
  if not app.config.get("TESTING"):
    update_system_metrics()


@app.route("/health", methods=["GET"])
@app.route("/api/health", methods=["GET"])
@track_metrics
def health():
  db_status = "healthy"
  try:
    db.session.execute(text("SELECT 1"))
  except SQLAlchemyError as exc:
    db_status = "unhealthy"
    log_event(logger, "application_error", "Database health check failed", {"error": str(exc)})

  return jsonify({
    "status": "healthy" if db_status == "healthy" else "degraded",
    "backend": "healthy",
    "database": db_status,
    "vault": get_vault_status(),
  })


@app.route("/api/login", methods=["POST"])
@track_metrics
def login():
  data = request.get_json(silent=True) or {}
  username = data.get("username", "guest")
  log_event(logger, "login", f"User login: {username}", {"username": username})
  return jsonify({"message": "Login successful", "username": username})


@app.route("/metrics", methods=["GET"])
def metrics():
  update_system_metrics()
  return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}


# --- Shipment CRUD ---

@app.route("/api/shipments", methods=["GET"])
@track_metrics
def get_shipments():
  shipments = Shipment.query.all()
  return jsonify([s.to_dict() for s in shipments])


@app.route("/api/shipments/<int:shipment_id>", methods=["GET"])
@track_metrics
def get_shipment(shipment_id):
  shipment = Shipment.query.get_or_404(shipment_id)
  return jsonify(shipment.to_dict())


@app.route("/api/shipments", methods=["POST"])
@track_metrics
def create_shipment():
  data = request.get_json()
  if not data:
    return jsonify({"error": "Request body required"}), 400

  required = ["shipment_id", "origin", "destination"]
  missing = [f for f in required if f not in data]
  if missing:
    return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

  weight = data.get("weight", data.get("cargo_weight"))
  if weight is None:
    return jsonify({"error": "Missing fields: weight"}), 400

  shipment = Shipment(
    shipment_id=data["shipment_id"],
    origin=data["origin"],
    destination=data["destination"],
    weight=float(weight),
    status=data.get("status", "Pending"),
  )
  db.session.add(shipment)
  db.session.commit()
  log_event(logger, "shipment_created", f"Shipment created: {shipment.shipment_id}", shipment.to_dict())
  return jsonify(shipment.to_dict()), 201


@app.route("/api/shipments/<int:shipment_id>", methods=["PUT"])
@track_metrics
def update_shipment(shipment_id):
  shipment = Shipment.query.get_or_404(shipment_id)
  data = request.get_json()
  if not data:
    return jsonify({"error": "Request body required"}), 400

  for field in ["shipment_id", "origin", "destination", "weight", "cargo_weight", "status"]:
    if field in data:
      if field in ("weight", "cargo_weight"):
        shipment.weight = float(data[field])
      else:
        setattr(shipment, field, data[field])

  db.session.commit()
  log_event(logger, "shipment_updated", f"Shipment updated: {shipment.shipment_id}", shipment.to_dict())
  return jsonify(shipment.to_dict())


@app.route("/api/shipments/<int:shipment_id>", methods=["DELETE"])
@track_metrics
def delete_shipment(shipment_id):
  shipment = Shipment.query.get_or_404(shipment_id)
  shipment_data = shipment.to_dict()
  db.session.delete(shipment)
  db.session.commit()
  log_event(logger, "shipment_deleted", f"Shipment deleted: {shipment_data['shipment_id']}", shipment_data)
  return jsonify({"message": "Shipment deleted", "shipment": shipment_data})


# --- Aircraft CRUD ---

@app.route("/api/aircraft", methods=["GET"])
@track_metrics
def get_aircraft():
  aircraft_list = Aircraft.query.all()
  return jsonify([a.to_dict() for a in aircraft_list])


@app.route("/api/aircraft/<int:aircraft_id>", methods=["GET"])
@track_metrics
def get_aircraft_by_id(aircraft_id):
  aircraft = Aircraft.query.get_or_404(aircraft_id)
  return jsonify(aircraft.to_dict())


@app.route("/api/aircraft", methods=["POST"])
@track_metrics
def create_aircraft():
  data = request.get_json()
  if not data:
    return jsonify({"error": "Request body required"}), 400

  required = ["aircraft_id", "aircraft_name"]
  missing = [f for f in required if f not in data]
  if missing:
    return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

  aircraft = Aircraft(
    aircraft_id=data["aircraft_id"],
    aircraft_name=data["aircraft_name"],
    status=data.get("status", "Active"),
  )
  db.session.add(aircraft)
  db.session.commit()
  log_event(logger, "aircraft_created", f"Aircraft created: {aircraft.aircraft_id}", aircraft.to_dict())
  return jsonify(aircraft.to_dict()), 201


@app.route("/api/aircraft/<int:aircraft_id>", methods=["PUT"])
@track_metrics
def update_aircraft(aircraft_id):
  aircraft = Aircraft.query.get_or_404(aircraft_id)
  data = request.get_json()
  if not data:
    return jsonify({"error": "Request body required"}), 400

  for field in ["aircraft_id", "aircraft_name", "status"]:
    if field in data:
      setattr(aircraft, field, data[field])

  db.session.commit()
  log_event(logger, "aircraft_updated", f"Aircraft updated: {aircraft.aircraft_id}", aircraft.to_dict())
  return jsonify(aircraft.to_dict())


@app.route("/api/aircraft/<int:aircraft_id>", methods=["DELETE"])
@track_metrics
def delete_aircraft(aircraft_id):
  aircraft = Aircraft.query.get_or_404(aircraft_id)
  aircraft_data = aircraft.to_dict()
  db.session.delete(aircraft)
  db.session.commit()
  log_event(logger, "aircraft_deleted", f"Aircraft deleted: {aircraft_data['aircraft_id']}", aircraft_data)
  return jsonify({"message": "Aircraft deleted", "aircraft": aircraft_data})


# --- Mock Telemetry ---

def _generate_telemetry(aircraft_id):
  import hashlib
  import random

  seed = int(hashlib.md5(aircraft_id.encode()).hexdigest()[:8], 16)
  rng = random.Random(seed + int(time.time() // 5))

  fuel_level = round(rng.uniform(40, 100), 1)
  altitude = round(rng.uniform(25000, 42000), 0)
  speed = round(rng.uniform(650, 900), 0)
  temperature = round(rng.uniform(-45, 25), 1)
  signal_strength = round(rng.uniform(72, 100), 1)
  battery_status = round(rng.uniform(80, 100), 1)

  health_roll = rng.random()
  if health_roll > 0.85:
    engine_health = "Critical"
  elif health_roll > 0.65:
    engine_health = "Warning"
  else:
    engine_health = "Good"

  return {
    "aircraft_id": aircraft_id,
    "fuel_level": fuel_level,
    "altitude": altitude,
    "speed": speed,
    "engine_health": engine_health,
    "temperature": temperature,
    "signal_strength": signal_strength,
    "battery_status": battery_status,
    "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
  }


@app.route("/api/telemetry", methods=["GET"])
@track_metrics
def get_telemetry():
  aircraft_id = request.args.get("aircraft_id")
  if aircraft_id:
    return jsonify(_generate_telemetry(aircraft_id))

  aircraft_list = Aircraft.query.all()
  if not aircraft_list:
    return jsonify([_generate_telemetry("AC-001")])

  return jsonify([_generate_telemetry(a.aircraft_id) for a in aircraft_list])


# --- Dashboard ---

def _build_dashboard_stats():
  from collections import Counter
  from datetime import datetime, timedelta

  from seed_data import SHIPMENT_CREATED_DATES

  shipments = Shipment.query.all()
  aircraft_list = Aircraft.query.all()

  status_counts = Counter(s.status for s in shipments)
  aircraft_status_counts = Counter(a.status for a in aircraft_list)

  weights = [s.weight for s in shipments]
  total_weight = sum(weights) if weights else 0
  delivered = [s for s in shipments if s.status == "Delivered"]
  heaviest = max(weights) if weights else 0

  today = datetime.utcnow().strftime("%Y-%m-%d")
  cargo_delivered_today = sum(
    s.weight for s in delivered
    if SHIPMENT_CREATED_DATES.get(s.shipment_id) == today
  )
  if cargo_delivered_today == 0 and delivered:
    cargo_delivered_today = sum(s.weight for s in delivered[:3])

  destination_weights = Counter()
  for s in shipments:
    destination_weights[s.destination] += s.weight

  daily_cargo = []
  for days_ago in range(6, -1, -1):
    day = (datetime.utcnow() - timedelta(days=days_ago)).strftime("%Y-%m-%d")
    day_weight = sum(
      s.weight for s in shipments
      if SHIPMENT_CREATED_DATES.get(s.shipment_id) == day
    )
    if day_weight == 0:
      day_weight = round(total_weight / 7 * (0.7 + (days_ago % 3) * 0.15))
    daily_cargo.append({"date": day, "weight": round(day_weight)})

  monthly_trend = []
  for months_ago in range(5, -1, -1):
    month_date = datetime.utcnow().replace(day=1) - timedelta(days=months_ago * 30)
    month_label = month_date.strftime("%b %Y")
    count = max(1, len(shipments) // 6 + (months_ago % 3))
    monthly_trend.append({"month": month_label, "shipments": count})

  range_labels = ["500-5K", "5K-10K", "10K-15K", "15K-20K", "20K+"]
  range_counts = {label: 0 for label in range_labels}
  for w in weights:
    if w < 5000:
      range_counts["500-5K"] += 1
    elif w < 10000:
      range_counts["5K-10K"] += 1
    elif w < 15000:
      range_counts["10K-15K"] += 1
    elif w < 20000:
      range_counts["15K-20K"] += 1
    else:
      range_counts["20K+"] += 1

  cargo_weight_distribution = [
    {"range": label, "count": range_counts[label]} for label in range_labels
  ]

  active_aircraft = aircraft_status_counts.get("Active", 0)
  maintenance_aircraft = aircraft_status_counts.get("Maintenance", 0)

  return {
    "total_shipments": len(shipments),
    "delivered_shipments": status_counts.get("Delivered", 0),
    "pending_shipments": status_counts.get("Pending", 0),
    "in_transit_shipments": status_counts.get("In Transit", 0),
    "active_aircraft": active_aircraft,
    "aircraft_under_maintenance": maintenance_aircraft,
    "flights_today": active_aircraft * 3 + 4,
    "system_uptime": 99.98,
    "total_cargo_weight": round(total_weight),
    "average_cargo_weight": round(total_weight / len(weights)) if weights else 0,
    "heaviest_shipment": heaviest,
    "cargo_delivered_today": round(cargo_delivered_today),
    "shipments_by_status": dict(status_counts),
    "aircraft_by_status": dict(aircraft_status_counts),
    "daily_cargo_volume": daily_cargo,
    "monthly_shipment_trend": monthly_trend,
    "cargo_weight_by_destination": [
      {"destination": dest, "weight": round(wt)}
      for dest, wt in destination_weights.most_common(8)
    ],
    "cargo_weight_distribution": cargo_weight_distribution,
    "telemetry_overview": [
      _generate_telemetry(a.aircraft_id) for a in aircraft_list[:6]
    ] if aircraft_list else [],
  }


@app.route("/api/dashboard", methods=["GET"])
@track_metrics
def dashboard():
  return jsonify(_build_dashboard_stats())


# --- System Health Dashboard ---

@app.route("/api/system-health", methods=["GET"])
@track_metrics
def system_health():
  db_status = "healthy"
  try:
    db.session.execute(text("SELECT 1"))
  except SQLAlchemyError:
    db_status = "unhealthy"

  return jsonify({
    "backend_status": "healthy",
    "database_status": db_status,
    "kubernetes_pods": {
      "frontend": {"status": "Running", "replicas": 2},
      "backend": {"status": "Running", "replicas": 2},
      "mysql": {"status": "Running", "replicas": 1},
    },
    "total_shipments": Shipment.query.count(),
    "total_aircraft": Aircraft.query.count(),
    "cpu_usage": psutil.cpu_percent(interval=None),
    "memory_usage": psutil.virtual_memory().percent,
  })


@app.errorhandler(Exception)
def handle_error(error):
  log_event(logger, "application_error", str(error), {"type": type(error).__name__})
  return jsonify({"error": str(error)}), 500


def _should_reseed_shipments():
  count = Shipment.query.count()
  if count == 0:
    return True
  if count <= 3:
    existing_ids = {s.shipment_id for s in Shipment.query.all()}
    if existing_ids <= LEGACY_SHIPMENT_IDS:
      return True
  return False


def _should_reseed_aircraft():
  count = Aircraft.query.count()
  if count == 0:
    return True
  if count <= 3:
    existing_ids = {a.aircraft_id for a in Aircraft.query.all()}
    if existing_ids <= LEGACY_AIRCRAFT_IDS:
      return True
  return False


def _seed_demo_data():
  if _should_reseed_shipments():
    Shipment.query.delete()
    db.session.add_all([
      Shipment(
        shipment_id=sid,
        origin=origin,
        destination=dest,
        weight=float(weight),
        status=status,
      )
      for sid, origin, dest, weight, status, _days in DEMO_SHIPMENTS
    ])

  if _should_reseed_aircraft():
    Aircraft.query.delete()
    db.session.add_all([
      Aircraft(aircraft_id=aid, aircraft_name=name, status=status)
      for aid, name, status in DEMO_AIRCRAFT
    ])


def init_db():
  with app.app_context():
    db.create_all()
    _seed_demo_data()
    db.session.commit()


if __name__ == "__main__":
  init_db()
  app.run(host="0.0.0.0", port=5000, debug=True)
