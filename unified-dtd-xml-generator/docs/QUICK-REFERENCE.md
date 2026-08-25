# Quick Reference Guide

## Common Commands

### Parse a DTD
```bash
node src/unified-cli.js parse <dtd-file>
```

### Generate Config
```bash
node src/unified-cli.js generate-config <schema-file>
```

### Generate XML
```bash
node src/unified-cli.js generate-xml <schema-file> <config-file> --count 5
```

### Track Coverage
```bash
node src/unified-cli.js track-coverage <schema-file> <xml-files> --output coverage/coverage.csv
```

## File Locations

| Type | Location | Example |
|------|----------|---------|
| DTD Files | `../Elseveir-DTD/` or `../ACS-DTD/` | `../Elseveir-DTD/art570/art570.dtd` |
| Schemas | `schemas/` | `schemas/art570-schema.json` |
| Configs | `configs/` | `configs/art570-config-comprehensive.yml` |
| XML Output | `output/` | `output/art570/art570-test-1.xml` |
| Coverage CSV | `coverage/` | `coverage/all-dtds-coverage.csv` |
| Reports | `reports/` | `reports/art570-analysis.md` |

## Processed DTDs

| DTD | Schema | Config | Output |
|-----|--------|--------|--------|
| art570 | `schemas/art570-schema.json` | `configs/art570-config-comprehensive.yml` | `output/art570/` |
| book570 | `schemas/book570-schema.json` | `configs/book570-config.yml` | `output/book570/` |
| si570 | `schemas/si570-schema.json` | `configs/si570-config.yml` | `output/si570/` |
| ACSJournal-v103 | `schemas/ACSJournal-v103-schema.json` | `configs/ACSJournal-v103-config.yml` | `output/ACSJournal/` |
| ACSIssueToc-v100 | `schemas/ACSIssueToc-v100-schema.json` | `configs/ACSIssueToc-v100-config.yml` | `output/ACSIssueToc/` |

## Workflow Examples

### Process a New DTD
```bash
# 1. Parse
node src/unified-cli.js parse path/to/new.dtd

# 2. Generate config
node src/unified-cli.js generate-config schemas/new-schema.json

# 3. Edit config (optional)
# Edit configs/new-config.yml to add more elements

# 4. Generate XML
node src/unified-cli.js generate-xml schemas/new-schema.json configs/new-config.yml --count 10 --output output/new
```

### Generate XML for All DTDs
```bash
# art570 (comprehensive)
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570

# book570
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 5 --output output/book570

# si570
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 5 --output output/si570

# ACSJournal
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config.yml --count 5 --output output/ACSJournal

# ACSIssueToc
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config.yml --count 5 --output output/ACSIssueToc
```

### Track Coverage for All DTDs
```bash
# Use the batch script (Windows)
scripts\track-all-dtds.bat

# Or use bash script (Unix/Linux/Mac)
bash scripts/track-all-dtds.sh

# Or manually track each DTD
CSV_FILE="coverage/all-dtds-coverage.csv"

# Elsevier DTDs
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output $CSV_FILE --customer Elsevier
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output $CSV_FILE --customer Elsevier
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output $CSV_FILE --customer Elsevier

# ACS DTDs
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output $CSV_FILE --customer ACS
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output $CSV_FILE --customer ACS
```

## Configuration Tips

### Mandatory Elements
```yaml
mandatory:
  element-name:
    min: 1
    max: 1
    content:
      template: |
        <element>content</element>
```

### Optional Elements
```yaml
optional:
  element-name:
    probability: 0.8  # 80% chance of inclusion
    content:
      template: |
        <element>content</element>
```

### Nested Elements
```yaml
mandatory:
  parent:
    min: 1
    max: 1
    content:
      child:
        min: 2
        max: 5
        template: |
          <child>{value}</child>
        values:
          - "Value 1"
          - "Value 2"
```

### Variable Substitution
```yaml
template: |
  <element id="{id}">
    <name>{name}</name>
    <value>{value}</value>
  </element>
names:
  - "Name 1"
  - "Name 2"
values:
  - "Value 1"
  - "Value 2"
```

## Troubleshooting

### "Cannot resolve QName" warnings
- These are XPath namespace warnings
- They don't affect XML generation
- Can be safely ignored

### "Maximum entity resolution depth reached"
- Occurs with complex entity nesting
- Parser handles this gracefully
- DTD is still parsed correctly

### "Config file already exists"
- Use `--overwrite` flag to replace
- Or manually delete the existing config

### Google Sheets errors
- **DEPRECATED**: Google Sheets integration has been replaced with CSV files
- See `CSV-COVERAGE-GUIDE.md` for the new CSV-based approach
- Old Google Sheets setup guide is in `docs/archive/`

## Element Coverage

### Check Coverage
```bash
# Count elements in generated XML
node count-elements.js output/art570/art570-test-1.xml
```

### art570 Coverage
- **Total elements**: 242
- **ce: namespace elements**: 173
- **Coverage**: 100% ✅
- **Config**: `configs/art570-config-comprehensive.yml`

### Other DTDs
- book570, si570, ACSJournal, ACSIssueToc have basic configs
- Need enhancement for full coverage
- Use art570 config as template

## Documentation Files

| File | Description |
|------|-------------|
| `README.md` | Installation and overview |
| `CSV-COVERAGE-GUIDE.md` | CSV-based coverage tracking guide |
| `CSV-MIGRATION-SUMMARY.md` | Google Sheets to CSV migration |
| `COMPREHENSIVE-COVERAGE-STATUS.md` | art570 coverage details |
| `MULTI-DTD-STATUS.md` | Multi-DTD processing status |
| `PROJECT-SUMMARY.md` | Complete project summary |
| `PROJECT-STRUCTURE.md` | Project organization |
| `QUICK-REFERENCE.md` | This file |

## Help

```bash
# Show CLI help
node src/unified-cli.js help

# Show version
node src/unified-cli.js --version
```

## Support

For issues or questions:
1. Check documentation files
2. Review error messages and logs
3. Verify file paths and parameters
4. Check Google Sheets setup if using coverage tracking
