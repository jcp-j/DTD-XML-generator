#!/bin/bash
# Step 3: Track coverage for all DTDs and generate CSV

echo "========================================"
echo "Step 3: Tracking Coverage for All DTDs"
echo "========================================"
echo ""

CSV_FILE="coverage/all-dtds-coverage.csv"

echo "Creating coverage CSV file: $CSV_FILE"
echo ""

echo "Tracking Elsevier DTDs..."
echo ""

echo "[1/5] Tracking art570 coverage..."
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output "$CSV_FILE" --customer Elsevier
echo ""

echo "[2/5] Tracking book570 coverage..."
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output "$CSV_FILE" --customer Elsevier
echo ""

echo "[3/5] Tracking si570 coverage..."
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output "$CSV_FILE" --customer Elsevier
echo ""

echo "Tracking ACS DTDs..."
echo ""

echo "[4/5] Tracking ACSJournal-v103 coverage..."
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output "$CSV_FILE" --customer "American Chemical Society"
echo ""

echo "[5/5] Tracking ACSIssueToc-v100 coverage..."
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output "$CSV_FILE" --customer "American Chemical Society"
echo ""

echo "========================================"
echo "Coverage tracking complete!"
echo "========================================"
echo ""
echo "CSV file: $CSV_FILE"
echo "Customer reports: reports/"
echo ""
echo "You can now open the CSV file in Excel or any spreadsheet application."
