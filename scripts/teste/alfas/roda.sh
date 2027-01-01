#!/bin/bash
export RAIZ=${RAIZ:-/home/user/dancer-ragnarok-} NODE_PATH=/tmp/lab/node_modules
cd /tmp/lab; xvfb-run -a node jogo.js "$@" 2>&1 | grep -v "^!function\|WARN THREE" | cut -c1-700 | tail -${N:-40}
