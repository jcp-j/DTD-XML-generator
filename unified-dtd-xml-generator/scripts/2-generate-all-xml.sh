#!/bin/bash
# Step 2: Generate XML files for all DTDs

echo "========================================"
echo "Step 2: Generating XML Files for All DTDs"
echo "========================================"
echo ""

COUNT=3
echo "Generating $COUNT XML files per DTD..."
echo ""

echo "Generating Elsevier XML files..."
echo ""

echo "[1/5] Generating art570 XML files..."
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count $COUNT --output output/art570
echo ""

echo "[2/5] Generating book570 XML files..."
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count $COUNT --output output/book570
echo ""

echo "[3/5] Generating si570 XML files..."
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count $COUNT --output output/si570
echo ""

echo "Generating ACS XML files..."
echo ""

echo "[4/5] Generating ACSJournal-v103 XML files..."
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count $COUNT --output output/ACSJournal-v103
echo ""

echo "[5/5] Generating ACSIssueToc-v100 XML files..."
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count $COUNT --output output/ACSIssueToc-v100
echo ""

echo "========================================"
echo "All XML files generated successfully!"
echo "Output directory: output/"
echo "========================================"
echo ""
echo "Next step: Run 3-track-coverage.sh"
