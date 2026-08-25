# Helper Scripts

This directory contains utility scripts to help with batch processing and automation.

---

## Coverage Tracking Scripts

### track-all-dtds.bat (Windows)

Batch script to track coverage for all 5 DTDs in one CSV file.

**Usage:**
```bash
scripts\track-all-dtds.bat
```

**What it does:**
1. Tracks coverage for art570
2. Tracks coverage for book570
3. Tracks coverage for si570
4. Tracks coverage for ACSJournal-v103
5. Tracks coverage for ACSIssueToc-v100
6. All results saved to `coverage/all-dtds-coverage.csv`

**Prerequisites:**
- XML files must already be generated in `output/` directories
- Schemas must exist in `schemas/` directory

---

### track-all-dtds.sh (Unix/Linux/Mac)

Bash script to track coverage for all 5 DTDs in one CSV file.

**Usage:**
```bash
bash scripts/track-all-dtds.sh
```

**What it does:**
Same as the Windows batch script above.

**Prerequisites:**
Same as above.

---

## Element Counting Scripts

### count-elements.js

Counts unique elements in generated XML files.

**Usage:**
```bash
node scripts/count-elements.js <xml-file>
```

**Examples:**
```bash
# Count elements in art570 XML
node scripts/count-elements.js output/art570/art570-test-1.xml

# Count elements in book570 XML
node scripts/count-elements.js output/book570/book570-test-1.xml
```

**Output:**
```
Total elements: 862
Unique elements: 175
```

---

## Configuration Scripts

### create-acs-comprehensive-config.cjs

Creates comprehensive configuration for ACS Journal DTD.

**Usage:**
```bash
node scripts/create-acs-comprehensive-config.cjs
```

**Output:**
- Creates `configs/ACSJournal-v103-config-comprehensive.yml`

---

### enhance-all-configs.cjs

Enhances all configuration files with comprehensive content.

**Usage:**
```bash
node scripts/enhance-all-configs.cjs
```

**Output:**
- Updates all config files in `configs/` directory

---

## Batch Processing Scripts

### batch-process-all-dtds.js

Processes multiple DTDs in batch mode.

**Usage:**
```bash
node scripts/batch-process-all-dtds.js
```

**What it does:**
1. Parses all DTDs
2. Generates configs
3. Generates XML files
4. Tracks coverage

---

### generate-comprehensive-config.js

Helper script for generating comprehensive configurations.

**Usage:**
```bash
node scripts/generate-comprehensive-config.js
```

---

## Creating Your Own Scripts

### Example: Generate XML for All DTDs

Create a file `scripts/generate-all-xml.bat`:

```batch
@echo off
echo Generating XML for all DTDs...

node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 5 --output output/book570
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 5 --output output/si570
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 5 --output output/ACSJournal-v103
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count 5 --output output/ACSIssueToc-v100

echo Done!
```

### Example: Complete Workflow Script

Create a file `scripts/complete-workflow.sh`:

```bash
#!/bin/bash

echo "========================================="
echo "Complete DTD Processing Workflow"
echo "========================================="

# Parse DTDs
echo "Step 1: Parsing DTDs..."
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd

# Generate configs (if needed)
echo "Step 2: Generating configs..."
# node src/unified-cli.js generate-config schemas/art570-schema.json
# (Skip if comprehensive configs already exist)

# Generate XML files
echo "Step 3: Generating XML files..."
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 10 --output output/art570
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 10 --output output/book570
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 10 --output output/si570

# Track coverage
echo "Step 4: Tracking coverage..."
CSV_FILE="coverage/all-dtds-coverage.csv"
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output "$CSV_FILE" --customer Elsevier
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output "$CSV_FILE" --customer Elsevier
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output "$CSV_FILE" --customer Elsevier

echo "========================================="
echo "Workflow complete!"
echo "CSV file: $CSV_FILE"
echo "========================================="
```

Make it executable:
```bash
chmod +x scripts/complete-workflow.sh
```

Run it:
```bash
bash scripts/complete-workflow.sh
```

---

## Tips

1. **Run from project root:** Always run scripts from the `unified-dtd-xml-generator/` directory
2. **Check prerequisites:** Ensure required files exist before running scripts
3. **Customize paths:** Edit scripts to match your DTD file locations
4. **Test first:** Test with one DTD before running batch scripts
5. **Check output:** Verify generated files after running scripts

---

## Troubleshooting

### Script not found
**Solution:** Make sure you're in the `unified-dtd-xml-generator/` directory

### Permission denied (Unix/Linux/Mac)
**Solution:** Make script executable: `chmod +x scripts/script-name.sh`

### XML files not found
**Solution:** Generate XML files first before running coverage tracking scripts

### CSV file not created
**Solution:** Check that the `coverage/` directory exists and you have write permissions

---

## See Also

- [COMMANDS.md](../COMMANDS.md) - Complete command reference
- [GETTING-STARTED.md](../GETTING-STARTED.md) - Quick start guide
- [README.md](../README.md) - Main documentation
