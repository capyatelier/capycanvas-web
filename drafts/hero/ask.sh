#!/bin/sh
DEMO_PORT=${HERO_PORT:-7795} DEMO_ASK_SECONDS=${ASK:-110} node /home/USER/code/capycanvas-web/site/scripts/capture/workspace/ask.mjs "$@"
