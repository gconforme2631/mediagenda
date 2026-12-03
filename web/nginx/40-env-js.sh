#!/bin/sh
# Genera env.js con la URL de la API recibida en la variable de entorno API_URL.
set -eu

: "${API_URL:=http://localhost:3000/api}"

cat > /usr/share/nginx/html/env.js <<EOF
window.__env = { apiUrl: '${API_URL}' };
EOF

echo "env.js generado con apiUrl=${API_URL}"