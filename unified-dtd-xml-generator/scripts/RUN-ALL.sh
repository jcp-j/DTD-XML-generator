#!/bin/bash
# Complete workflow: Parse DTDs, Generate XML, Track Coverage

echo "========================================"
echo "Complete DTD XML Generator Workflow"
echo "========================================"
echo ""
echo "This script will:"
echo "1. Parse all DTD files"
echo "2. Generate XML files for all DTDs"
echo "3. Track coverage and create CSV report"
echo ""
echo "Press Enter to start..."
read

# Step 1: Parse DTDs
bash scripts/1-parse-all-dtds.sh

# Step 2: Generate XML
bash scripts/2-generate-all-xml.sh

# Step 3: Track Coverage
bash scripts/3-track-coverage.sh

echo ""
echo "========================================"
echo "Complete workflow finished!"
echo "========================================"
echo ""
echo "Generated files:"
echo "- Schemas: schemas/"
echo "- XML files: output/"
echo "- Coverage CSV: coverage/all-dtds-coverage.csv"
echo "- Customer reports: reports/"
echo ""
