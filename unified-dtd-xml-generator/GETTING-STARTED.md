# Getting Started Guide

## Quick Start (3 Steps)

### 1. Parse DTD Files
```bash
cd unified-dtd-xml-generator
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
```

### 2. Generate XML Files
```bash
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570
```

### 3. Track Coverage
```bash
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/coverage.csv
```

## Complete Workflow for All DTDs

### Step 1: Parse All DTD Files (One-Time Setup)

Run these commands to parse all 5 DTD files:

```bash
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/book570/book570.dtd
node src/unified-cli.js parse ../Elseveir-DTD/issue570/si570.dtd
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSJournal-v103.dtd
node src/unified-cli.js parse ../ACS-DTD/dtd/ACSIssueToc-v100.dtd
```

**What this does:**
- Parses DTD files and extracts element definitions
- Creates JSON schema files in `schemas/` directory
- Identifies namespaces, attributes, and supporting files

**Output:** 5 schema files created in `schemas/` directory

---

### Step 2: Generate XML Test Files

Generate XML files for each DTD using the comprehensive configs:

```bash
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570

node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 5 --output output/book570

node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 5 --output output/si570

node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 5 --output output/ACSJournal-v103

node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count 5 --output output/ACSIssueToc-v100
```

**What this does:**
- Generates 5 XML test files for each DTD (25 files total)
- Uses comprehensive configurations for maximum element coverage
- Creates well-formed, valid XML files

**Output:** XML files in `output/{dtd-name}/` directories

---

### Step 3: Track Coverage (Create CSV Report)

Track element coverage for all DTDs in a single CSV file:

```bash
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/all-dtds.csv --customer Elsevier

node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/all-dtds.csv --customer Elsevier

node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/all-dtds.csv --customer Elsevier

node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/all-dtds.csv --customer ACS

node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/all-dtds.csv --customer ACS
```

**What this does:**
- Analyzes XML files to identify which elements are used
- Creates/updates a CSV file with coverage matrix
- Generates customer-specific reports (optional)

**Output:** 
- `coverage/all-dtds.csv` - Coverage matrix for all DTDs
- `reports/{customer}-{dtd}-coverage.md` - Detailed reports

---

## Using Batch Scripts

### Windows
```bash
scripts\track-all-dtds.bat
```

### Unix/Linux/Mac
```bash
bash scripts/track-all-dtds.sh
```

These scripts automatically track coverage for all DTDs.

---

## Understanding the Output

### Schemas (`schemas/`)
JSON files containing DTD structure:
- Element definitions
- Attribute lists
- Namespaces
- Content models

### XML Files (`output/`)
Generated test XML files organized by DTD:
```
output/
├── art570/
│   ├── art570-test-1.xml
│   ├── art570-test-2.xml
│   └── ...
├── book570/
├── si570/
├── ACSJournal-v103/
└── ACSIssueToc-v100/
```

### Coverage CSV (`coverage/`)
CSV file showing element coverage across DTDs:
```csv
Element,art570,book570,si570,ACSJournal-v103,ACSIssueToc-v100
ce:abstract,✓,✓,✓,,
ce:author,✓,✓,✓,,
article,✓,,,✓,
...
```

- ✓ = Element is covered in the DTD
- Empty = Element is not covered

### Reports (`reports/`)
Markdown reports with detailed coverage statistics:
- Total elements
- Covered elements
- Coverage percentage
- Lists of covered/uncovered elements

---

## Command Options

### Parse Command
```bash
node src/unified-cli.js parse <dtd-file>
```

### Generate XML Command
```bash
node src/unified-cli.js generate-xml <schema-file> <config-file> [options]

Options:
  --count N       Number of XML files to generate (default: 5)
  --output DIR    Output directory (default: output)
```

### Track Coverage Command
```bash
node src/unified-cli.js track-coverage <schema-file> <xml-files...> [options]

Options:
  --output FILE      CSV output file (default: coverage/coverage.csv)
  --customer NAME    Generate customer-specific report
```

---

## Troubleshooting

### "DTD file not found"
- Check the DTD file path is correct
- Ensure you're in the `unified-dtd-xml-generator` directory

### "Schema file not found"
- Run the parse command first to generate the schema

### "Config file not found"
- Use the pre-built comprehensive configs in `configs/` directory

### "No XML files generated"
- Check the config file has content
- Verify schema and config paths are correct

---

## Next Steps

1. **View Coverage**: Open `coverage/all-dtds.csv` in Excel or Google Sheets
2. **Review XML**: Check generated XML files in `output/` directories
3. **Read Reports**: View customer reports in `reports/` directory
4. **Customize Configs**: Edit YAML configs in `configs/` to add more elements

---

## Additional Resources

- **[COMMANDS.md](COMMANDS.md)** - Complete command reference
- **[COMMAND-SUMMARY.md](COMMAND-SUMMARY.md)** - Quick command summary
- **[CSV-COVERAGE-GUIDE.md](docs/CSV-COVERAGE-GUIDE.md)** - Coverage tracking guide
- **[README.md](README.md)** - Project overview

---

## Support

For help:
```bash
node src/unified-cli.js help
```

For detailed documentation, see the `docs/` directory.
