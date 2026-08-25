# Unified DTD XML Generator

A Node.js-based system to parse any DTD (Document Type Definition) file and generate valid XML test data with comprehensive coverage tracking.

## Features

- **DTD-Agnostic Parsing**: Parse any DTD file (Elsevier, ACS, JATS, and more) into structured JSON schema
- **Automatic Config Generation**: Generate YAML configuration files from DTD analysis
- **XML Test Data Generation**: Create multiple valid XML test files with variations
- **Coverage Tracking**: Track element coverage across DTDs using CSV files
- **Multi-Customer Support**: Support for multiple DTD formats without code modifications
- **Comprehensive Validation**: Zero-tolerance validation with detailed error reporting

## Installation

```bash
cd unified-dtd-xml-generator
npm install
```

### Requirements

- Node.js v18 or higher
- npm or yarn package manager

**New to this tool?** See [GETTING-STARTED.md](GETTING-STARTED.md) for a step-by-step guide.

## Quick Start

### Automated Workflow (Recommended)

Run all steps automatically:

**Windows:**
```cmd
scripts\RUN-ALL.bat
```

**Unix/Linux/Mac:**
```bash
bash scripts/RUN-ALL.sh
```

This will:
1. Parse all 5 DTD files
2. Generate XML files for all DTDs
3. Track coverage and create CSV report

### Manual Workflow

#### 1. Parse DTD Files

**All DTDs:**
```bash
# Windows
scripts\1-parse-all-dtds.bat

# Unix/Linux/Mac
bash scripts/1-parse-all-dtds.sh
```

**Single DTD:**
```bash
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
```

#### 2. Generate XML Files

**All DTDs:**
```bash
# Windows
scripts\2-generate-all-xml.bat

# Unix/Linux/Mac
bash scripts/2-generate-all-xml.sh
```

**Single DTD:**
```bash
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 5 --output output/art570
```

#### 3. Track Coverage

**All DTDs:**
```bash
# Windows
scripts\3-track-coverage.bat

# Unix/Linux/Mac
bash scripts/3-track-coverage.sh
```

**Single DTD:**
```bash
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/coverage.csv --customer Elsevier
```

### Quick Command Reference

See [COMMANDS.md](COMMANDS.md) for all available commands.

## Project Structure

```
unified-dtd-xml-generator/
├── src/
│   ├── dtd-parser.js          # DTD parsing module
│   ├── config-generator.js    # Configuration generation module
│   ├── xml-generator.js       # XML generation module
│   ├── validator.js           # XML validation module
│   ├── coverage-tracker.js    # Coverage tracking module
│   ├── dtd-analyzer.js        # DTD analysis module
│   ├── unified-cli.js         # CLI interface
│   └── utils/
│       ├── logger.js          # Logging utility
│       ├── config-validator.js # Config validation
│       ├── retry.js           # Retry logic
│       └── dtd-manager.js     # Multi-DTD management
├── test/                      # Test files
├── schemas/                   # Generated JSON schemas
├── configs/                   # YAML configuration files
├── output/                    # Generated XML files
├── reports/                   # Coverage reports
├── templates/                 # XML template files
├── package.json
└── README.md
```

## Automated Scripts

Automated scripts are available in the `scripts/` directory for easy batch processing:

### Complete Workflow
```bash
# Windows
scripts\RUN-ALL.bat

# Unix/Linux/Mac
bash scripts/RUN-ALL.sh
```

### Individual Steps
```bash
# Step 1: Parse all DTDs
scripts\1-parse-all-dtds.bat  # Windows
bash scripts/1-parse-all-dtds.sh  # Unix/Linux/Mac

# Step 2: Generate all XML files
scripts\2-generate-all-xml.bat  # Windows
bash scripts/2-generate-all-xml.sh  # Unix/Linux/Mac

# Step 3: Track coverage
scripts\3-track-coverage.bat  # Windows
bash scripts/3-track-coverage.sh  # Unix/Linux/Mac
```

See [scripts/README.md](scripts/README.md) for detailed script documentation.

## Documentation

### Quick References
- **[GETTING-STARTED.md](GETTING-STARTED.md)** - Step-by-step getting started guide (start here!)
- **[COMMANDS.md](COMMANDS.md)** - Complete command reference for all operations
- **[scripts/README.md](scripts/README.md)** - Automated scripts guide
- **[CHANGELOG.md](CHANGELOG.md)** - Version history and changes

### Comprehensive Guides
- **[Quick Reference](docs/QUICK-REFERENCE.md)** - Common commands and quick tips
- **[CSV Coverage Guide](docs/CSV-COVERAGE-GUIDE.md)** - Guide for tracking coverage with CSV files
- **[CSV Migration Summary](docs/CSV-MIGRATION-SUMMARY.md)** - Google Sheets to CSV migration
- **[Project Summary](docs/PROJECT-SUMMARY.md)** - Complete project overview and achievements
- **[Project Structure](docs/PROJECT-STRUCTURE.md)** - Project organization

### DTD Status Documentation
- **[Enhanced DTD Status](docs/ENHANCED-DTD-STATUS.md)** - Status of all DTD configurations
- **[Multi-DTD Status](docs/MULTI-DTD-STATUS.md)** - Multi-DTD processing details
- **[Comprehensive Coverage Status](docs/COMPREHENSIVE-COVERAGE-STATUS.md)** - art570 100% coverage details
- **[Element Coverage](docs/ELEMENT-COVERAGE.md)** - Element coverage analysis
- **[Content Expansion](docs/CONTENT-EXPANSION.md)** - Content expansion documentation
- **[Inline Formatting](docs/INLINE-FORMATTING.md)** - Inline formatting elements guide

## Supported DTDs

Currently supports 5 DTD formats:

### Elsevier DTDs
- **art570** - Journal articles (100% element coverage)
- **book570** - Books and book chapters
- **si570** - Serial issues

### ACS DTDs
- **ACSJournal-v103** - ACS journal articles (JATS-based)
- **ACSIssueToc-v100** - ACS issue table of contents

## CLI Commands

### Parse DTD
```bash
node src/unified-cli.js parse <dtd-file>
```

### Analyze DTD
```bash
node src/unified-cli.js analyze <dtd-file>
```

### Generate Configuration
```bash
node src/unified-cli.js generate-config <schema-file> [--overwrite]
```

### Generate XML
```bash
node src/unified-cli.js generate-xml <schema-file> <config-file> [--count N] [--output DIR]
```

### Track Coverage
```bash
node src/unified-cli.js track-coverage <schema-file> <xml-files...> [--output <csv-file>] [--customer <name>]
```

### Export Validation Rules (JSON/CSV)
```bash
node src/unified-cli.js export-rules <schema-file> [--format json|csv] [--output <file>]
```

### List Validation Rules (Markdown)
```bash
node src/unified-cli.js list-rules <schema-file> [--output <file>]
```

### Help
```bash
node src/unified-cli.js help
```

## Examples

### Full Workflow
```bash
# 1. Parse DTD
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd

# 2. Generate config
node src/unified-cli.js generate-config schemas/art570-schema.json

# 3. Generate XML (10 files)
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 10 --output output/art570

# 4. Track coverage
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv --customer Elsevier

# 5. Export required/optional rules
node src/unified-cli.js export-rules schemas/art570-schema.json --format json
node src/unified-cli.js export-rules schemas/art570-schema.json --format csv --output reports/art570-validation-rules.csv
```

## Key Features

### 100% Element Coverage
The art570 configuration achieves 100% coverage of all 173 `ce:` namespace elements, including:
- Complete metadata (ISBN, ISSN, DOI, copyright)
- Full author and affiliation information
- Multi-section body with subsections
- Figures, tables, and textboxes
- Inline formatting (bold, italic, super/subscript)
- Mathematical formulas and chemical structures
- Bibliography with multiple references
- Acknowledgments and supplementary sections

### CSV-Based Coverage Tracking
Track element coverage across multiple DTDs in a simple CSV file:
- Automatic CSV creation and updates
- Coverage indicators (✓ for covered elements)
- Multi-DTD comparison in a single file
- Customer-specific reports
- No external dependencies or authentication required

### Flexible Configuration
YAML-based configuration allows:
- Mandatory and optional elements
- Probability-based element inclusion
- Template-based content generation
- Variable substitution
- Min/max occurrence specifications

### Validation Layer
The validation layer is derived from parsed DTD schema rules and is used in three places:
- `src/dtd-parser.js`: classifies child elements as required/optional/conditional/repeated from content models
- `src/config-generator.js`: maps validation metadata into generated config (`mandatory`, `optional`, and `validation`)
- `src/xml-generator.js`: enforces required children and applies optional-child inclusion from config and schema rules

You can export required/optional element rules directly from a schema:

```bash
# Markdown report
node src/unified-cli.js list-rules schemas/art570-schema.json --output reports/art570-validation-rules.md

# JSON export
node src/unified-cli.js export-rules schemas/art570-schema.json --format json --output reports/art570-validation-rules.json

# CSV export
node src/unified-cli.js export-rules schemas/art570-schema.json --format csv --output reports/art570-validation-rules.csv
```

If you want CSV-only element lists in a dedicated folder:

```bash
mkdir "list of elements"
node src/unified-cli.js export-rules schemas/art570-schema.json --format csv --output "list of elements/art570-validation-rules.csv"
```

## Next Steps (DTD_XML_gen)

Run the validation-aware flow from this folder:

```bash
cd DTD_XML_gen/unified-dtd-xml-generator

# 1. Parse a DTD and produce schema with validation metadata
node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd

# 2. Generate config that includes required/optional validation mapping
node src/unified-cli.js generate-config schemas/art570-schema.json --overwrite

# 3. Generate XML using the updated config
node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 1 --output output/art570

# 4. Validate generated XML and track coverage
node src/unified-cli.js validate output/art570/*.xml
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --output coverage/art570-coverage.csv --customer Elsevier
```

For regression checks in this same folder:

```bash
npm test -- --runInBand test/dtd-parser.test.js test/config-generator.test.js test/xml-generator.test.js
```

### Validation Sync Checklist

Use this checklist whenever you change validation behavior in this folder:

1. Update parser classification in `src/dtd-parser.js`:
	- `parseContentModel`
	- `buildValidationInfo`
2. Update config mapping in `src/config-generator.js`:
	- `analyzeValidation`
	- `generateMandatorySection`
	- `generateOptionalSection`
3. Update XML enforcement in `src/xml-generator.js`:
	- `enforceValidationRules`
	- `createValidationElement`
4. Add or adjust tests in:
	- `test/dtd-parser.test.js`
	- `test/config-generator.test.js`
	- `test/xml-generator.test.js`
5. Re-run the focused regression suite:

```bash
npm test -- --runInBand test/dtd-parser.test.js test/config-generator.test.js test/xml-generator.test.js
```

Note: Treat `DTD_XML_gen/unified-dtd-xml-generator` as the primary code path for validation-layer changes.

## License

ISC
