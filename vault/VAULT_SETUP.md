# HashiCorp Vault Integration for AeroTitan

## Overview

AeroTitan uses HashiCorp Vault to manage sensitive configuration values. Secrets are never hardcoded in source code — they are injected as environment variables at runtime.

## Managed Secrets

| Secret Key | Description |
|---|---|
| DB_HOST | MySQL database hostname |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| SECRET_KEY | Flask application secret key |

## Development Setup (Docker Compose)

Vault runs in dev mode via docker-compose:

```bash
# Vault is available at http://localhost:8200
# Dev root token: dev-root-token
```

### Store Secrets in Vault

```bash
export VAULT_ADDR=http://localhost:8200
export VAULT_TOKEN=dev-root-token

vault secrets enable -path=secret kv-v2

vault kv put secret/aerotitan \
  DB_HOST=mysql \
  DB_USER=aerotitan \
  DB_PASSWORD=aerotitan_pass \
  SECRET_KEY=production-secret-key-here
```

### Read Secrets

```bash
vault kv get secret/aerotitan
vault kv get -field=DB_PASSWORD secret/aerotitan
```

## Application Integration

The backend reads secrets from environment variables (see `backend/vault_integration.py`):

```python
secrets = {
    "DB_HOST": os.getenv("DB_HOST"),
    "DB_USER": os.getenv("DB_USER"),
    "DB_PASSWORD": os.getenv("DB_PASSWORD"),
    "SECRET_KEY": os.getenv("SECRET_KEY"),
}
```

## Kubernetes Integration

In Kubernetes, secrets are stored in `kubernetes/secrets.yaml` and mounted as environment variables. In production, use Vault Agent Injector:

```yaml
annotations:
  vault.hashicorp.com/agent-inject: "true"
  vault.hashicorp.com/role: "aerotitan-app"
  vault.hashicorp.com/agent-inject-secret-db: "secret/data/aerotitan"
  vault.hashicorp.com/agent-inject-template-db: |
    {{- with secret "secret/data/aerotitan" -}}
    export DB_PASSWORD="{{ .Data.data.DB_PASSWORD }}"
  {{- end }}
```

## Vault Policy Example

```hcl
path "secret/data/aerotitan" {
  capabilities = ["read"]
}
```

## Security Best Practices

1. Never commit secrets to Git
2. Use `.env.example` for documentation only
3. Rotate secrets regularly
4. Use Vault dynamic secrets for database credentials in production
5. Enable audit logging in Vault

## Verification

```bash
# Check Vault status
vault status

# Verify app reads secrets
curl http://localhost:5000/api/health
```
