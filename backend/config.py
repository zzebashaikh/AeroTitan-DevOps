import os
from dotenv import load_dotenv

load_dotenv()


class Config:
  """Application configuration loaded from environment variables."""

  SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
  DB_HOST = os.getenv("DB_HOST", "mysql")
  DB_PORT = os.getenv("DB_PORT", "3306")
  DB_USER = os.getenv("DB_USER", "aerotitan")
  DB_PASSWORD = os.getenv("DB_PASSWORD", "aerotitan_pass")
  DB_NAME = os.getenv("DB_NAME", "aerotitan_db")

  SQLALCHEMY_DATABASE_URI = os.getenv(
    "DATABASE_URL",
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}",
  )
  SQLALCHEMY_TRACK_MODIFICATIONS = False
