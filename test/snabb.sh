#!/bin/sh
# All worlds at the same time: test/snabb.sh <rounds> <skill>
cd "$(dirname "$0")/.." ; for t in 0 1 2 3 4 5; do node test/spela.js $t $1 $2 > /tmp/tj$t & done; wait; cat /tmp/tj[0-5]
