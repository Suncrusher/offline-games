#!/bin/bash
set -eu
cd "$(dirname "$0")"
exec bash android/build.sh
