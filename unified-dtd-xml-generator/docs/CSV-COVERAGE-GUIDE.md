# CSV Coverage Tracking Guide

This guide explains how to use the CSV-based coverage tracking feature to monitor element coverage across multiple DTDs.

## Overview

The coverage tracker analyzes your generated XML files and creates a CSV file showing which elements from each DTD are covered. This provides a simple, portable way to track coverage without requiring external services or authentication.

## Quick Start

### Basic Usage

Track coverage for a single DTD:

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/*.xml \
  --output coverage/art570-coverage.csv
```

### Track Multiple DTDs

Run the command for each DTD to build a comprehensive coverage matrix:

```bash
# Track art570
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/*.xml \
  --output coverage/coverage.csv

# Track book570 (adds to same CSV)
node src/unified-cli.js track-coverage \
  schemas/book570-schema.json \
  output/book570/*.xml \
  --output coverage/coverage.csv

# Track ACSJournal-v103 (adds to same CSV)
node src/unified-cli.js track-coverage \
  schemas/ACSJournal-v103-schema.json \
  output/ACSJournal-v103/*.xml \
  --output coverage/coverage.csv
```

### Generate Customer Reports

Create a detailed coverage report for a specific customer:

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/*.xml \
  --output coverage/coverage.csv \
  --customer Elsevier
```

This generates:
- `coverage/coverage.csv` - Coverage matrix
- `reports/Elsevier-art570-coverage.md` - Detailed customer report

## CSV Format

The generated CSV file has the following structure:

```csv
Element,art570,book570,si570,ACSJournal-v103,ACSIssueToc-v100
ce:abstract,✓,✓,✓,,
ce:affiliation,✓,✓,✓,,
ce:author,✓,✓,✓,,
ce:bibliography,✓,✓,✓,,
ce:bold,✓,✓,✓,,
...
```

- **First column**: Element name
- **Subsequent columns**: DTD names
- **✓**: Element is covered in the DTD's XML files
- **Empty**: Element is not covered

## Command Options

### Required Arguments

- `<schema-file>`: Path to the JSON schema file (e.g., `schemas/art570-schema.json`)
- `<xml-files...>`: One or more XML files to analyze (supports wildcards)

### Optional Arguments

- `--output <csv-file>`: Path to CSV output file (default: `coverage/coverage.csv`)
- `--customer <name>`: Generate a customer-specific report in the `reports/` directory

## Output Files

### CSV Coverage File

Location: `coverage/coverage.csv` (or custom path)

Contains a matrix showing element coverage across all tracked DTDs. This file is updated incrementally - each run adds or updates a column for the specified DTD.

### Customer Report

Location: `reports/<customer>-<dtd>-coverage.md`

Generated when using `--customer` option. Contains:
- Coverage statistics (total, covered, percentage)
- List of covered elements
- List of uncovered elements
- Link to CSV file
- Timestamp

## Examples

### Example 1: Track Single DTD

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/art570-test-1.xml \
  output/art570/art570-test-2.xml \
  output/art570/art570-test-3.xml \
  --output coverage/art570.csv
```

### Example 2: Track All XML Files

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/*.xml \
  --output coverage/coverage.csv
```

### Example 3: Generate Customer Report

```bash
node src/unified-cli.js track-coverage \
  schemas/ACSJournal-v103-schema.json \
  output/ACSJournal-v103/*.xml \
  --output coverage/acs-coverage.csv \
  --customer "American Chemical Society"
```

### Example 4: Batch Process All DTDs

Create a script to process all DTDs:

```bash
#!/bin/bash

DTDS=("art570" "book570" "si570" "ACSJournal-v103" "ACSIssueToc-v100")

for dtd in "${DTDS[@]}"; do
  echo "Processing $dtd..."
  node src/unified-cli.js track-coverage \
    schemas/${dtd}-schema.json \
    output/${dtd}/*.xml \
    --output coverage/all-dtds.csv
done

echo "Coverage tracking complete! See coverage/all-dtds.csv"
```

## Console Output

When you run the coverage tracker, you'll see output like:

```
✅ Coverage tracking completed!

📊 Coverage Statistics for art570:
   Total Elements: 242
   Covered Elements: 175
   Coverage: 72.31%
   Uncovered: 67

📄 CSV file: coverage/coverage.csv
📄 Customer documentation: reports/Elsevier-art570-coverage.md

⚠️  Uncovered elements:
   - ce:acknowledgment
   - ce:appendix
   - ce:biography
   ...
```

## Tips

1. **Use the same CSV file** for all DTDs to build a comprehensive coverage matrix
2. **Run incrementally** - the CSV file is updated, not overwritten
3. **Generate customer reports** for stakeholder communication
4. **Track over time** - commit CSV files to version control to track coverage improvements
5. **Analyze gaps** - use the uncovered elements list to improve your configurations

## Advantages Over Google Sheets

- ✅ No authentication or credentials required
- ✅ No external dependencies
- ✅ Works offline
- ✅ Easy to version control
- ✅ Simple to share and review
- ✅ Can be imported into any spreadsheet tool
- ✅ Portable and lightweight

## Viewing CSV Files

You can view CSV files in:
- **Excel**: Open directly or import
- **Google Sheets**: File → Import → Upload
- **LibreOffice Calc**: Open directly
- **VS Code**: Install CSV extension for formatted viewing
- **Command line**: `cat coverage/coverage.csv` or `column -t -s, coverage/coverage.csv`

## Troubleshooting

### CSV file not created

- Ensure the output directory exists or will be created
- Check file permissions
- Verify schema and XML file paths are correct

### Missing elements in CSV

- Ensure XML files contain the elements you expect
- Check that the schema file includes all elements
- Verify XML files are well-formed

### Incorrect coverage indicators

- Regenerate XML files with updated configurations
- Ensure XML files match the DTD schema
- Check for namespace mismatches

## Next Steps

After tracking coverage:

1. Review the CSV file to identify gaps
2. Update your YAML configurations to include missing elements
3. Regenerate XML files
4. Re-run coverage tracking to verify improvements
5. Share CSV files and customer reports with stakeholders
