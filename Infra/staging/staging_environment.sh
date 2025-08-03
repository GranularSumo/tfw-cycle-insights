#!/bin/bash
set -euo pipefail

echo "Installing Docker Compose..."
apt-get update -y
apt-get install docker.io docker-compose -y

mkdir -p /usr/local/app
cd /usr/local/app


