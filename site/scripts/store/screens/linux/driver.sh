#!/bin/sh
if [ "$1" = --list ]; then
    echo 'store_capture: test'
    exit 0
fi
exec "$STORE_NODE" "$(dirname "$(realpath "$0")")/run.mjs"
