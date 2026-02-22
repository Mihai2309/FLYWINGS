#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

PORT="${1:-4173}"

echo "Starting FLYWINGS on http://localhost:${PORT}"
python3 -m http.server "${PORT}"
