# Command Line Reference
## List Elements Report, XML Generation & Coverage CSV

---

## 1. LIST ELEMENTS REPORT GENERATION

Generate a report of all elements in a DTD schema.

### Command Syntax
```bash
node src/unified-cli.js analyze <dtd-file-path>
```

### Examples

#### art570 DTD
```bash
node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd
```

#### book570 DTD
```bash
node src/unified-cli.js analyze ../Elseveir-DTD/book570/book570.dtd
```

#### si570 DTD
```bash
node src/unified-cli.js analyze ../Elseveir-DTD/issue570/si570.dtd
```

#### ACSJournal-v103 DTD
```bash
node src/unified-cli.js analyze ../ACS-DTD/dtd/ACSJournal-v103.dtd
```

#### ACSIssueToc-v100 DTD
```bash
node src/unified-cli.js analyze ../ACS-DTD/dtd/ACSIssueToc-v100.dtd
```

### Output
- **Location**: `reports/{dtd-name}-analysis.md`
- **Contains**: 
  - Total elements count
  - Element hierarchy
  - Attribute mappings
  - Root elements
  - Max depth information

### All DTDs at Once
```bash
node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd
node src/unified-cli.js analyze ../Elseveir-DTD/book570/book570.dtd
node src/unified-cli.js analyze ../Elseveir-DTD/issue570/si570.dtd
node src/unified-cli.js analyze ../ACS-DTD/dtd/ACSJournal-v103.dtd
node src/unified-cli.js analyze ../ACS-DTD/dtd/ACSIssueToc-v100.dtd
```

---

## 2. XML FILE GENERATION

Generate XML test files from schema and configuration files.

### Command Syntax
```bash
node src/unified-cli.js generate-xml <schema-file> <config-file> [--count N] [--output DIR]
```

### Parameters
- `<schema-file>` - Path to JSON schema file (required)
- `<config-file>` - Path to YAML configuration file (required)
- `--count N` - Number of XML files to generate (default: 5)
- `--output DIR` - Output directory path (default: output)

### Examples

#### Generate 1 XML file for art570
```bash
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570
```

#### Generate 1 XML file for book570
```bash
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 1 --output output/book570
```

#### Generate 1 XML file for si570
```bash
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 1 --output output/si570
```

#### Generate 1 XML file for ACSJournal-v103
```bash
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config.yml --count 1 --output output/ACSJournal-v103
```

#### Generate 1 XML file for ACSIssueToc-v100
```bash
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config.yml --count 1 --output output/ACSIssueToc-v100
```

### Generate Multiple Files
```bash
# Generate 5 files for art570
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 5 --output output/art570

# Generate 10 files for book570
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 10 --output output/book570

# Generate 20 files for si570
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 20 --output output/si570
```

### Generate for All DTDs (1 file each)
```bash
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570 && \
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 1 --output output/book570 && \
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 1 --output output/si570 && \
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config.yml --count 1 --output output/ACSJournal-v103 && \
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config.yml --count 1 --output output/ACSIssueToc-v100
```

### Output
- **Location**: `output/{dtd-name}/{dtd-name}-test-{n}.xml`
- **Example files**:
  - `output/art570/art570-test-1.xml`
  - `output/book570/book570-test-1.xml`
  - `output/si570/si570-test-1.xml`
  - `output/ACSJournal-v103/ACSJournal-v103-test-1.xml`
  - `output/ACSIssueToc-v100/ACSIssueToc-v100-test-1.xml`

---

## 3. COVERAGE CSV GENERATION

Generate element coverage reports in CSV format.

### Command Syntax
```bash
node src/unified-cli.js track-coverage <schema-file> <xml-files> [--output FILE] [--customer NAME]
```

### Parameters
- `<schema-file>` - Path to JSON schema file (required)
- `<xml-files>` - Path(s) to XML files (can use wildcards: `*.xml`)
- `--output FILE` - CSV output file path (default: coverage/coverage.csv)
- `--customer NAME` - Customer name for report (optional)

### Examples

#### Generate coverage for art570 (1 file)
```bash
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv
```

#### Generate coverage for book570 (1 file)
```bash
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/book570-coverage.csv
```

#### Generate coverage for si570 (1 file)
```bash
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/si570-coverage.csv
```

#### Generate coverage for ACSJournal-v103 (1 file)
```bash
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/ACSJournal-v103-coverage.csv
```

#### Generate coverage for ACSIssueToc-v100 (1 file)
```bash
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/ACSIssueToc-v100-coverage.csv
```

### With Customer Names
```bash
# Elsevier DTDs
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv --customer Elsevier
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/book570-coverage.csv --customer Elsevier
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/si570-coverage.csv --customer Elsevier

# ACS DTDs
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/ACSJournal-v103-coverage.csv --customer ACS
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/ACSIssueToc-v100-coverage.csv --customer ACS
```

### Generate Unified Coverage Report
```bash
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/all-dtds.csv && \
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/all-dtds.csv && \
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/all-dtds.csv && \
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/all-dtds.csv && \
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/all-dtds.csv
```

### Output
- **Location**: `coverage/{filename}.csv`
- **Contents**: 
  - Element name
  - Element count (how many times it appears in generated XML)
  - Coverage status (covered/uncovered)
  - Coverage percentage
  - Optional: Customer-specific report in `reports/{customer}-{dtd}-coverage.md`

### CSV Output Example
```
element,count,status,coverage_percentage
article,1,covered,100
item-info,1,covered,100
jid,1,covered,100
aid,1,covered,100
ce:article-number,1,covered,100
...
```

---

## COMPLETE WORKFLOW EXAMPLES

### Workflow 1: Single DTD (art570) - Full Pipeline
```bash
# Step 1: Analyze DTD and generate report
node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd

# Step 2: Generate XML file
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570

# Step 3: Generate coverage report
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv
```

### Workflow 2: All DTDs - Generate XML + Coverage
```bash
# Generate XML for all DTDs
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570 && \
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 1 --output output/book570 && \
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 1 --output output/si570 && \
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config.yml --count 1 --output output/ACSJournal-v103 && \
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config.yml --count 1 --output output/ACSIssueToc-v100

# Generate coverage for all DTDs
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv && \
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/book570-coverage.csv && \
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/si570-coverage.csv && \
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/ACSJournal-v103-coverage.csv && \
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/ACSIssueToc-v100-coverage.csv
```

### Workflow 3: Analyze All + Generate All + Coverage All
```bash
# Step 1: Analyze all DTDs
node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd
node src/unified-cli.js analyze ../Elseveir-DTD/book570/book570.dtd
node src/unified-cli.js analyze ../Elseveir-DTD/issue570/si570.dtd
node src/unified-cli.js analyze ../ACS-DTD/dtd/ACSJournal-v103.dtd
node src/unified-cli.js analyze ../ACS-DTD/dtd/ACSIssueToc-v100.dtd

# Step 2: Generate XML for all
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570 && \
node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 1 --output output/book570 && \
node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 1 --output output/si570 && \
node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config.yml --count 1 --output output/ACSJournal-v103 && \
node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config.yml --count 1 --output output/ACSIssueToc-v100

# Step 3: Generate coverage for all
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv && \
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --output coverage/book570-coverage.csv && \
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --output coverage/si570-coverage.csv && \
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal-v103/*.xml --output coverage/ACSJournal-v103-coverage.csv && \
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc-v100/*.xml --output coverage/ACSIssueToc-v100-coverage.csv
```

---

## FILE LOCATIONS

### Input Files
| Type | Location |
|------|----------|
| Schemas | `schemas/{dtd-name}-schema.json` |
| Configs | `configs/{dtd-name}-config.yml` |

### Output Files
| Type | Location |
|------|----------|
| Element Reports | `reports/{dtd-name}-analysis.md` |
| XML Files | `output/{dtd-name}/{dtd-name}-test-{n}.xml` |
| Coverage CSV | `coverage/{filename}.csv` |
| Coverage Reports | `reports/{customer}-{dtd}-coverage.md` |

### Current Files Ready to Use
```
✓ schemas/art570-schema.json
✓ schemas/book570-schema.json
✓ schemas/si570-schema.json
✓ schemas/ACSJournal-v103-schema.json
✓ schemas/ACSIssueToc-v100-schema.json

✓ configs/art570-config.yml (100% coverage)
✓ configs/book570-config.yml (100% coverage)
✓ configs/si570-config.yml (100% coverage)
✓ configs/ACSJournal-v103-config.yml (100% coverage)
✓ configs/ACSIssueToc-v100-config.yml (100% coverage)

✓ output/art570/art570-test-1.xml
✓ output/book570/book570-test-1.xml
✓ output/si570/si570-test-1.xml
✓ output/ACSJournal-v103/ACSJournal-v103-test-1.xml
✓ output/ACSIssueToc-v100/ACSIssueToc-v100-test-1.xml

✓ coverage/art570-coverage.csv
✓ coverage/book570-coverage.csv
✓ coverage/si570-coverage.csv
✓ coverage/ACSJournal-v103-coverage.csv
✓ coverage/ACSIssueToc-v100-coverage.csv
```

---

## QUICK REFERENCE

### 1. List Elements (Analyze DTD)
```bash
node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd
```

### 2. Generate XML (1 file)
```bash
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570
```

### 3. Generate Coverage CSV
```bash
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv
```

---

## TROUBLESHOOTING

### "DTD file not found"
- Verify DTD path is correct
- Run command from `unified-dtd-xml-generator` directory

### "Schema file not found"
- Run `generate-xml` command first to create schema from DTD
- Check schema exists in `schemas/` directory

### "No XML files generated"
- Verify config file has content
- Check output directory has write permissions

### "Coverage CSV not created"
- Ensure XML files exist at specified path
- Check schema file path is correct
- Verify `coverage/` directory exists or can be created
