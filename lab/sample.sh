set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
node app/kibpack/cli.js keygen lab --dir "$tmp" >/dev/null
node app/kibpack/cli.js pack lab/sample --key "$tmp/lab.key.pem" --out "$tmp/test.kibgames"
node app/kibpack/cli.js verify "$tmp/test.kibgames"
bash lab/replay.sh "$tmp/test.kibgames"
