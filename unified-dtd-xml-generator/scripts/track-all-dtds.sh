#!/bin/bash

# Bash script to track coverage for all DTDs

echo "========================================"
echo "Tracking Coverage for All DTDs"
echo "========================================"
echo ""

OUTPUT_CSV="coverage/all-dtds-coverage.csv"

echo "Processing art570..."
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output "$OUTPUT_CSV"
echo ""

echo "Processing book570..."
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output "$OUTPUT_CSV"
echo ""

echo "Processing si570..."
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output "$OUTPUT_CSV"
echo ""

echo "Processing ACSJournal-v103..."
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output "$OUTPUT_CSV"
echo ""

echo "Processing ACSIssueToc-v100..."
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output "$OUTPUT_CSV"
echo ""

echo "========================================"
echo "Coverage tracking complete!"
echo "CSV file: $OUTPUT_CSV"
echo "========================================"
