set -eu
export K1_TEST=$(mktemp -d)
touch "$K1_TEST/lab-only"
for file in "${@}"; do
 timeout 25 app/node_modules/electron/dist/electron lab/replay.cjs "$file"
done
