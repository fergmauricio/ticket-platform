#!/usr/bin/env bash
# Copia os .env.example para .env em cada serviço.
# Rode uma vez após clonar o repositório, antes do primeiro "docker compose up".

set -e

for dir in services/*/; do
  service=$(basename "$dir")
  if [ -f "$dir/.env.example" ] && [ ! -f "$dir/.env" ]; then
    cp "$dir/.env.example" "$dir/.env"
    echo "✓ $service/.env criado"
  else
    echo "- $service/.env já existe, pulando"
  fi
done

echo ""
echo "Setup concluído. Agora rode: docker compose up --build"
