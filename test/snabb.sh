#!/bin/sh
# All nine worlds, four at a time: test/snabb.sh <rounds> <skill>
cd "$(dirname "$0")/.." ; T=$(mktemp -d); printf '%s\n' 0 1 2 3 4 5 6 7 8 | xargs -P 4 -I{} sh -c "node test/spela.js {} ${1:-1} ${2:-3} > $T/{}"; cat $T/*; rm -r "$T"
