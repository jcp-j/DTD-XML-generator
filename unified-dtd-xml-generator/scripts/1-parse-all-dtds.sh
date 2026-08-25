#!/bin/bash
# Step 1: Parse all DTD files and generate JSON schemas

echo "========================================"
echo "Step 1: Parsing All DTD Files"
echo "========================================"
echo ""

echo "Parsing Elsevier DTDs..."
echo ""

echo "[1/5] Parsing art570.dtd..."
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
echo ""

echo "[2/5] Parsing book570.dtd..."
node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd
echo ""

echo "[3/5] Parsing si570.dtd..."
node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd
echo ""

echo "Parsing ACS DTDs..."
echo ""

echo "[4/5] Parsing ACSJournal-v103.dtd..."
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSJournal-v103.dtd
echo ""

echo "[5/5] Parsing ACSIssueToc-v100.dtd..."
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSIssueToc-v100.dtd
echo ""

echo "========================================"
echo "All DTD files parsed successfully!"
echo "Schemas saved in: schemas/"
echo "========================================"
echo ""
echo "Next step: Run 2-generate-all-xml.sh"
