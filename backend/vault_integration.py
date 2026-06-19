"""
Vault integration example for AeroTitan.

In production, secrets are stored in HashiCorp Vault and injected
as environment variables at runtime. This module demonstrates
how the application reads secrets without hardcoding them.
"""

import os


def load_secrets_from_vault():
  """
  Example Vault integration pattern.

  In a real deployment:
  1. Vault Agent or CSI driver injects secrets as env vars
  2. Or use hvac client to fetch from Vault API at startup

  Example Vault CLI commands:
    vault kv put secret/aerotitan \
      DB_HOST=mysql.aerotitan.svc.cluster.local \
      DB_USER=aerotitan \
      DB_PASSWORD=<secure-password> \
      SECRET_KEY=<secure-key>

    vault kv get -field=DB_PASSWORD secret/aerotitan
  """
  secrets = {
    "DB_HOST": os.getenv("DB_HOST"),
    "DB_USER": os.getenv("DB_USER"),
    "DB_PASSWORD": os.getenv("DB_PASSWORD"),
    "SECRET_KEY": os.getenv("SECRET_KEY"),
  }

  # Allow defaults in development via docker-compose / .env
  return secrets


def get_vault_status():
  """Return Vault integration status for health checks."""
  vault_addr = os.getenv("VAULT_ADDR", "http://vault:8200")
  vault_role = os.getenv("VAULT_ROLE", "aerotitan-app")
  return {
    "vault_addr": vault_addr,
    "vault_role": vault_role,
    "secrets_source": "environment_variables",
    "integration": "vault_kv_v2_example",
  }
