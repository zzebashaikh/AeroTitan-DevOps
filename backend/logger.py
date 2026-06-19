import json
import logging
import sys
from datetime import datetime, timezone


class ELKFormatter(logging.Formatter):
  """Format logs as JSON for ELK Stack ingestion."""

  def format(self, record):
    log_entry = {
      "timestamp": datetime.now(timezone.utc).isoformat(),
      "level": record.levelname,
      "service": "aerotitan-backend",
      "message": record.getMessage(),
      "event_type": getattr(record, "event_type", "application"),
      "module": record.module,
    }
    if hasattr(record, "details"):
      log_entry["details"] = record.details
    return json.dumps(log_entry)


def setup_logger():
  logger = logging.getLogger("aerotitan")
  logger.setLevel(logging.INFO)
  handler = logging.StreamHandler(sys.stdout)
  handler.setFormatter(ELKFormatter())
  if not logger.handlers:
    logger.addHandler(handler)
  return logger


def log_event(logger, event_type, message, details=None):
  extra = {"event_type": event_type}
  if details:
    extra["details"] = details
  record = logger.makeRecord(
    logger.name,
    logging.INFO,
    "(unknown)",
    0,
    message,
    (),
    None,
  )
  record.event_type = event_type
  if details:
    record.details = details
  logger.handle(record)
