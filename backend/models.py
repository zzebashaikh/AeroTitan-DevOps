from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Shipment(db.Model):
  __tablename__ = "shipments"

  id = db.Column(db.Integer, primary_key=True)
  shipment_id = db.Column(db.String(50), unique=True, nullable=False)
  origin = db.Column(db.String(100), nullable=False)
  destination = db.Column(db.String(100), nullable=False)
  weight = db.Column(db.Float, nullable=False)
  status = db.Column(db.String(50), nullable=False, default="Pending")

  def to_dict(self):
    from seed_data import get_created_date

    return {
      "id": self.id,
      "shipment_id": self.shipment_id,
      "origin": self.origin,
      "destination": self.destination,
      "weight": self.weight,
      "cargo_weight": self.weight,
      "status": self.status,
      "created_date": get_created_date(self.shipment_id),
    }


class Aircraft(db.Model):
  __tablename__ = "aircraft"

  id = db.Column(db.Integer, primary_key=True)
  aircraft_id = db.Column(db.String(50), unique=True, nullable=False)
  aircraft_name = db.Column(db.String(100), nullable=False)
  status = db.Column(db.String(50), nullable=False, default="Active")

  def to_dict(self):
    return {
      "id": self.id,
      "aircraft_id": self.aircraft_id,
      "aircraft_name": self.aircraft_name,
      "status": self.status,
    }
