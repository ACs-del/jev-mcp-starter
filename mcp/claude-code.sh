#!/usr/bin/env bash
set -euo pipefail

: "${JEVMODEL_API_KEY:?Set JEVMODEL_API_KEY from https://jevmodel.org/dashboard/}"

claude mcp add jevmodel https://jevmodel.org/mcp \
  --transport http \
  --header "Authorization: Bearer ${JEVMODEL_API_KEY}"
