"""Demo seed data for AeroTitan aviation logistics platform."""

from datetime import datetime, timedelta

# (shipment_id, origin, destination, weight_kg, status, days_ago)
DEMO_SHIPMENTS = [
  ("AT-1001", "Mumbai", "Dubai", 12500, "In Transit", 12),
  ("AT-1002", "Singapore", "Tokyo", 8750, "Delivered", 18),
  ("AT-1003", "London", "Frankfurt", 4200, "Pending", 3),
  ("AT-1004", "New York", "Toronto", 18000, "In Transit", 7),
  ("AT-1005", "Paris", "Amsterdam", 6500, "Delivered", 22),
  ("AT-1006", "Sydney", "Auckland", 9200, "Pending", 2),
  ("AT-1007", "Hong Kong", "Seoul", 14300, "In Transit", 9),
  ("AT-1008", "Los Angeles", "Chicago", 22000, "Delivered", 15),
  ("AT-1009", "Doha", "Mumbai", 11500, "Pending", 1),
  ("AT-1010", "Frankfurt", "Madrid", 7800, "Delivered", 25),
  ("AT-1011", "Tokyo", "Singapore", 5600, "Delivered", 20),
  ("AT-1012", "Dubai", "London", 16400, "Delivered", 28),
  ("AT-1013", "Toronto", "New York", 3800, "Pending", 4),
  ("AT-1014", "Seoul", "Hong Kong", 10100, "In Transit", 6),
  ("AT-1015", "Amsterdam", "Paris", 2900, "Delivered", 30),
  ("AT-1016", "Auckland", "Sydney", 6700, "Pending", 5),
  ("AT-1017", "Madrid", "Frankfurt", 13200, "In Transit", 8),
  ("AT-1018", "Chicago", "Los Angeles", 19500, "Delivered", 14),
  ("AT-1019", "Mumbai", "Doha", 8300, "Pending", 2),
  ("AT-1020", "Frankfurt", "London", 11000, "In Transit", 10),
]

# (aircraft_id, aircraft_name, status)
DEMO_AIRCRAFT = [
  ("AC-001", "Titan-X1", "Active"),
  ("AC-002", "Titan-X2", "Active"),
  ("AC-003", "Cargo Hawk", "Active"),
  ("AC-004", "SkyFreighter Alpha", "Maintenance"),
  ("AC-005", "SkyFreighter Beta", "Active"),
  ("AC-006", "AeroCargo Prime", "Active"),
  ("AC-007", "Titan Falcon", "Active"),
  ("AC-008", "Cargo Eagle", "Maintenance"),
  ("AC-009", "SkyTitan Heavy", "Offline"),
  ("AC-010", "Global Freighter", "Active"),
]

LEGACY_SHIPMENT_IDS = {"SHP-001", "SHP-002", "SHP-003"}
LEGACY_AIRCRAFT_IDS = {"AT-001", "AT-002", "AT-003"}

SHIPMENT_CREATED_DATES = {
  shipment_id: (datetime.utcnow() - timedelta(days=days_ago)).strftime("%Y-%m-%d")
  for shipment_id, _, _, _, _, days_ago in DEMO_SHIPMENTS
}


def get_created_date(shipment_id):
  return SHIPMENT_CREATED_DATES.get(shipment_id)
