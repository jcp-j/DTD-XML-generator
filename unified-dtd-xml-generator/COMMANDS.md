# Complete Command Reference

This document provides all commands needed to process DTD files and generate XML with coverage tracking.

## Table of Contents
1. [Process DTD Files](#process-dtd-files)
2. [Generate XML Files](#generate-xml-files)
3. [Track Coverage](#track-coverage)
4. [Complete Workflows](#complete-workflows)

---

## Process DTD Files

### Step 1: Parse DTD to JSON Schema

Parse a DTD file and generate a JSON schema:

```bash
# Elsevier art570
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd

# Elsevier book570
node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd

# Elsevier si570
node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd

# ACS Journal
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSJournal-v103.dtd

# ACS Issue TOC
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSIssueToc-v100.dtd
```

**Output:** Creates `schemas/{dtd-name}-schema.json`

### Step 2: Generate Configuration File

Generate a YAML configuration from the schema:

```bash
# art570
node src/unified-cli.js generate-config schemas/art570-schema.json

# book570
node src/unified-cli.js generate-config schemas/book570-schema.json

# si570
node src/unified-cli.js generate-config schemas/si570-schema.json

# ACSJournal-v103
node src/unified-cli.js generate-config schemas/ACSJournal-v103-schema.json

# ACSIssueToc-v100
node src/unified-cli.js generate-config schemas/ACSIssueToc-v100-schema.json
```

**Output:** Creates `configs/{dtd-name}-config.yml`

**Note:** Use the standard config files for complete XML output with 100% element coverage:
- `configs/art570-config.yml` ✅ (100% coverage)
- `configs/book570-config.yml` ✅ (100% coverage)
- `configs/si570-config.yml` ✅ (100% coverage)
- `configs/ACSJournal-v103-config.yml` ✅ (100% coverage)
- `configs/ACSIssueToc-v100-config.yml` ✅ (100% coverage)

---

## Generate XML Files

### Generate XML from Schema and Config

```bash
# art570 (1 file)
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570

# book570 (1 file)
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 1 --output output/book570

# si570 (1 file)
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 1 --output output/si570

# ACSJournal-v103 (1 file)
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config.yml --count 1 --output output/ACSJournal-v103

# ACSIssueToc-v100 (1 file)
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config.yml --count 1 --output output/ACSIssueToc-v100
```

**Parameters:**
- `--count N` - Number of XML files to generate (default: 5)
- `--output DIR` - Output directory (default: output)

**Output:** Creates XML files in the specified output directory

---

## Track Coverage

### Create CSV Coverage Report

Track element coverage for generated XML files:

```bash
# art570
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/all-dtds.csv --customer Elsevier

# book570
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/all-dtds.csv --customer Elsevier

# si570
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/all-dtds.csv --customer Elsevier

# ACSJournal-v103
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/all-dtds.csv --customer ACS

# ACSIssueToc-v100
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/all-dtds.csv --customer ACS
```

**Parameters:**
- `--output FILE` - CSV output file (default: coverage/coverage.csv)
- `--customer NAME` - Generate customer-specific report

**Output:**
- CSV file: `coverage/all-dtds.csv`
- Customer report: `reports/{customer}-{dtd}-coverage.md` (if --customer specified)

### Track All DTDs at Once

Use the batch scripts:

**Windows:**
```bash
scripts\track-all-dtds.bat
```

**Unix/Linux/Mac:**
```bash
bash scripts/track-all-dtds.sh
```

---

## Complete Workflows

### Workflow 1: Process Single DTD (art570)

```bash
# Step 1: Parse DTD
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd

# Step 2: Generate config (or use existing comprehensive config)
node src/unified-cli.js generate-config schemas/art570-schema.json

# Step 3: Generate XML files
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 10 --output output/art570

# Step 4: Track coverage
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv --customer Elsevier
```

### Workflow 2: Process All Elsevier DTDs

```bash
# Parse all Elsevier DTDs
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd

# Generate configs (if needed)
node src/unified-cli.js generate-config schemas/art570-schema.json
node src/unified-cli.js generate-config schemas/book570-schema.json
node src/unified-cli.js generate-config schemas/si570-schema.json

# Generate XML files
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 5 --output output/book570
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 5 --output output/si570

# Track coverage (all in one CSV)
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/elsevier.csv
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/elsevier.csv
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/elsevier.csv
```

### Workflow 3: Process All ACS DTDs

```bash
# Parse all ACS DTDs
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSJournal-v103.dtd
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSIssueToc-v100.dtd

# Generate configs (if needed)
node src/unified-cli.js generate-config schemas/ACSJournal-v103-schema.json
node src/unified-cli.js generate-config schemas/ACSIssueToc-v100-schema.json

# Generate XML files
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 5 --output output/ACSJournal-v103
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count 5 --output output/ACSIssueToc-v100

# Track coverage (all in one CSV)
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/acs.csv
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/acs.csv
```

### Workflow 4: Process All DTDs and Create Unified Coverage

```bash
# Parse all DTDs
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSJournal-v103.dtd
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSIssueToc-v100.dtd

# Generate XML for all DTDs
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 20 --output output/art570
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config-comprehensive.yml --count 20 --output output/book570
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config-comprehensive.yml --count 20 --output output/si570
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 20 --output output/ACSJournal-v103
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count 20 --output output/ACSIssueToc-v100

# Track coverage for all DTDs (unified CSV)
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/journal_art_570.csv --customer Elsevier
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/all-dtds.csv --customer Elsevier
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/all-dtds.csv --customer Elsevier
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/all-dtds.csv --customer ACS
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/all-dtds.csv --customer ACS
```

---

## Additional Commands

### Analyze DTD Structure

```bash
node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd
```

**Output:** Creates `reports/{dtd-name}-analysis.md`

### Validate XML Files

```bash
node src/unified-cli.js validate output/art570/*.xml --report reports/validation.md
```

### Count Elements in XML

```bash
node scripts/count-elements.js output/art570/art570-test-1.xml
```

### Show Help

```bash
node src/unified-cli.js help
```

---

## Quick Copy-Paste Commands

### Generate Everything for All DTDs

```bash
# Parse
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd && node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd && node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd && node src/unified-cli.js parse ../ACS-DTD/dtd/ACSJournal-v103.dtd && node src/unified-cli.js parse ../ACS-DTD/dtd/ACSIssueToc-v100.dtd

# Generate XML
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570 && node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 5 --output output/book570 && node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 5 --output output/si570 && node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 5 --output output/ACSJournal-v103 && node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count 5 --output output/ACSIssueToc-v100

# Track Coverage
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/all-dtds.csv && node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/all-dtds.csv && node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/all-dtds.csv && node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/all-dtds.csv && node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/all-dtds.csv
```

---

## Troubleshooting

### DTD File Not Found
- Check the DTD file path is correct
- Ensure you're running commands from the `unified-dtd-xml-generator` directory

### Schema File Not Found
- Run the parse command first to generate the schema
- Check the schema file exists in `schemas/` directory

### Config File Not Found
- Run generate-config command first
- Or use the pre-built comprehensive configs

### No XML Files Generated
- Check the config file has content
- Verify the schema and config paths are correct
- Check the output directory permissions

### Coverage Tracking Fails
- Ensure XML files exist in the specified path
- Check the schema file path is correct
- Verify the output directory for CSV exists or can be created

---

## File Paths Reference

| DTD | Location |
|-----|----------|
| art570 | `../Elseveir-DTD/art570/art570.dtd` |
| book570 | `../Elseveir-DTD/book570/book570.dtd` |
| si570 | `../Elseveir-DTD/issue570/si570.dtd` |
| ACSJournal-v103 | `../ACS-DTD/dtd/ACSJournal-v103.dtd` |
| ACSIssueToc-v100 | `../ACS-DTD/dtd/ACSIssueToc-v100.dtd` |

| Output | Location |
|--------|----------|
| Schemas | `schemas/{dtd-name}-schema.json` |
| Configs | `configs/{dtd-name}-config.yml` |
| XML Files | `output/{dtd-name}/{dtd-name}-test-{n}.xml` |
| Coverage CSV | `coverage/all-dtds.csv` |
| Reports | `reports/{customer}-{dtd}-coverage.md` |
