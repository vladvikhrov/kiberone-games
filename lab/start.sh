#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
exec app/node_modules/electron/dist/electron lab/main.cjs
