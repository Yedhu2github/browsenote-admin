#!/bin/bash
# Cron Job Script to automate Gemini CLI content updates
# Usage: ./cron_update.sh
# To add to cron: `crontab -e` -> `0 8 * * * /absolute/path/to/cron_update.sh >> /absolute/path/to/cron_update.log 2>&1`

# Ensure we are in the right directory
cd "$(dirname "$0")"

echo "========================================"
echo "Running Content Updater at $(date)"
echo "========================================"

# Run Gemini CLI in headless/prompt mode using the skill
gemini -p "Activate the content-updater skill and process today's batch of updates." --approval-mode=yolo

echo "Done."
