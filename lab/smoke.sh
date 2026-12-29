set -eu
export K1_TEST=$(mktemp -d)
touch "$K1_TEST/lab-only"
mkdir -p docs/img
for flag in --first --resume; do
 timeout 70 app/node_modules/electron/dist/electron lab/main.cjs --test "$flag" "$@"
done
