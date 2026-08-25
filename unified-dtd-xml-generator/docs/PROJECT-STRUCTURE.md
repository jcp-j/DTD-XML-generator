# Project Structure

## Directory Organization

```
unified-dtd-xml-generator/
├── src/                           # Source code
│   ├── dtd-parser.js             # DTD parsing and schema generation
│   ├── dtd-analyzer.js           # Deep structure analysis
│   ├── config-generator.js       # Configuration file generation
│   ├── xml-generator.js          # XML file generation
│   ├── coverage-tracker.js       # Google Sheets integration
│   ├── validator.js              # XML validation
│   ├── unified-cli.js            # Command-line interface
│   └── utils/
│       └── logger.js             # Logging utility
│
├── test/                          # Test files
│   └── dtd-parser.test.js        # Unit tests
│
├── schemas/                       # Generated JSON schemas
│   ├── art570-schema.json
│   ├── book570-schema.json
│   ├── si570-schema.json
│   ├── ACSJournal-v103-schema.json
│   └── ACSIssueToc-v100-schema.json
│
├── configs/                       # YAML configuration files
│   ├── art570-config-comprehensive.yml      # 100% coverage
│   ├── art570-config-full.yml               # Legacy
│   ├── book570-config.yml
│   ├── si570-config.yml
│   ├── ACSJournal-v103-config-comprehensive.yml
│   └── ACSIssueToc-v100-config-comprehensive.yml
│
├── output/                        # Generated XML files
│   ├── art570/
│   ├── book570/
│   ├── si570/
│   ├── ACSJournal/
│   └── ACSIssueToc/
│
├── coverage/                       # Coverage tracking CSV files
│   └── all-dtds-coverage.csv     # Multi-DTD coverage matrix
│
├── reports/                       # Analysis and coverage reports
│   └── art570-analysis.md
│
├── templates/                     # XML template files (optional)
│
├── docs/                          # Documentation
│   ├── PROJECT-STRUCTURE.md      # This file
│   ├── QUICK-REFERENCE.md        # Quick command reference
│   ├── PROJECT-SUMMARY.md        # Complete project overview
│   ├── CSV-COVERAGE-GUIDE.md     # CSV coverage tracking guide
│   ├── CSV-MIGRATION-SUMMARY.md  # Google Sheets to CSV migration
│   ├── ENHANCED-DTD-STATUS.md    # Enhanced DTD configurations
│   ├── MULTI-DTD-STATUS.md       # Multi-DTD processing status
│   ├── COMPREHENSIVE-COVERAGE-STATUS.md  # art570 coverage details
│   ├── ELEMENT-COVERAGE.md       # Element coverage analysis
│   ├── CONTENT-EXPANSION.md      # Content expansion guide
│   ├── INLINE-FORMATTING.md      # Inline formatting guide
│   └── archive/
│       └── GOOGLE-SHEETS-SETUP.md  # Archived Google Sheets guide
│
├── scripts/                       # Helper scripts
│   ├── count-elements.js         # Count elements in XML
│   ├── create-acs-comprehensive-config.cjs  # ACS config generator
│   ├── enhance-all-configs.cjs   # Config enhancement script
│   ├── batch-process-all-dtds.js # Batch processing script
│   ├── generate-comprehensive-config.js  # Config generation helper
│   ├── track-all-dtds.bat        # Windows batch coverage tracking
│   └── track-all-dtds.sh         # Unix/Linux coverage tracking
│
├── package.json                   # Node.js dependencies
├── jest.config.js                 # Jest test configuration
└── README.md                      # Main documentation
```

## Source Code (`src/`)

### Core Modules

#### `dtd-parser.js`
- Parses DTD files into JSON schemas
- Resolves external entity references
- Extracts elements, attributes, namespaces
- Handles circular dependencies

#### `dtd-analyzer.js`
- Performs deep structure analysis
- Identifies supporting files
- Extracts element hierarchy
- Identifies style attributes
- Generates analysis reports

#### `config-generator.js`
- Generates YAML configuration from schemas
- Analyzes common patterns
- Extracts namespaces and attributes
- Creates template structures
- Supports overwrite protection

#### `xml-generator.js`
- Generates XML files from schema and config
- Handles mandatory and optional elements
- Implements probability-based inclusion
- Supports template loading
- XPath-based value injection
- Creates variations across files

#### `coverage-tracker.js`
- CSV-based coverage tracking
- Element extraction from schemas
- XML file analysis
- Coverage calculation
- CSV file creation and updates
- Customer-specific reports

#### `validator.js`
- XML well-formedness checking
- DTD compliance validation
- Inline style validation
- Coverage analysis
- Validation report generation

#### `unified-cli.js`
- Command-line interface
- Command routing
- Parameter validation
- Help documentation

### Utilities (`src/utils/`)

#### `logger.js`
- Structured logging
- Log levels (INFO, WARN, ERROR)
- Timestamp formatting

## Configuration Files (`configs/`)

### Elsevier DTDs
- `art570-config-comprehensive.yml` - 100% element coverage (173 elements)
- `book570-config.yml` - Comprehensive book structure
- `si570-config.yml` - Comprehensive serial issue structure

### ACS DTDs
- `ACSJournal-v103-config-comprehensive.yml` - Full JATS article
- `ACSIssueToc-v100-config-comprehensive.yml` - Complete TOC

## Documentation (`docs/`)

### User Guides
- **QUICK-REFERENCE.md** - Common commands and quick tips
- **CSV-COVERAGE-GUIDE.md** - CSV-based coverage tracking guide
- **CSV-MIGRATION-SUMMARY.md** - Google Sheets to CSV migration details

### Technical Documentation
- **PROJECT-SUMMARY.md** - Complete project overview
- **PROJECT-STRUCTURE.md** - This file
- **ENHANCED-DTD-STATUS.md** - Status of all DTD configurations
- **MULTI-DTD-STATUS.md** - Multi-DTD processing details

### Coverage Documentation
- **COMPREHENSIVE-COVERAGE-STATUS.md** - art570 100% coverage
- **ELEMENT-COVERAGE.md** - Element coverage analysis
- **CONTENT-EXPANSION.md** - Content expansion details
- **INLINE-FORMATTING.md** - Inline formatting guide

### Archived Documentation
- **archive/GOOGLE-SHEETS-SETUP.md** - Legacy Google Sheets setup (archived)

## Helper Scripts (`scripts/`)

### Utility Scripts

#### `count-elements.js`
Counts unique elements in generated XML files.
```bash
node scripts/count-elements.js output/art570/art570-test-1.xml
```

#### `create-acs-comprehensive-config.cjs`
Generates comprehensive configuration for ACS Journal DTD.
```bash
node scripts/create-acs-comprehensive-config.cjs
```

#### `enhance-all-configs.cjs`
Creates comprehensive configurations for all DTDs.
```bash
node scripts/enhance-all-configs.cjs
```

#### `batch-process-all-dtds.js`
Batch processes multiple DTDs.
```bash
node scripts/batch-process-all-dtds.js
```

#### `track-all-dtds.bat` / `track-all-dtds.sh`
Batch process coverage tracking for all DTDs.
```bash
# Windows
scripts\track-all-dtds.bat

# Unix/Linux/Mac
bash scripts/track-all-dtds.sh
```

## Output Structure (`output/`)

Each DTD has its own output directory:

```
output/
├── art570/
│   ├── art570-test-1.xml
│   ├── art570-test-2.xml
│   └── art570-test-3.xml
├── book570/
│   ├── book570-test-1.xml
│   ├── book570-test-2.xml
│   └── book570-test-3.xml
├── si570/
│   ├── si570-test-1.xml
│   ├── si570-test-2.xml
│   └── si570-test-3.xml
├── ACSJournal/
│   ├── ACSJournal-v103-test-1.xml
│   ├── ACSJournal-v103-test-2.xml
│   └── ACSJournal-v103-test-3.xml
└── ACSIssueToc/
    ├── ACSIssueToc-v100-test-1.xml
    ├── ACSIssueToc-v100-test-2.xml
    └── ACSIssueToc-v100-test-3.xml
```

## File Naming Conventions

### Schemas
Format: `{dtd-name}-schema.json`
- Example: `art570-schema.json`

### Configs
Format: `{dtd-name}-config[-variant].yml`
- Example: `art570-config-comprehensive.yml`
- Example: `ACSJournal-v103-config-comprehensive.yml`

### XML Output
Format: `{dtd-name}-test-{number}.xml`
- Example: `art570-test-1.xml`
- Example: `ACSJournal-v103-test-1.xml`

### Reports
Format: `{dtd-name}-{report-type}.md`
- Example: `art570-analysis.md`
- Example: `Elsevier-art570-coverage.md`

## Dependencies

### Production Dependencies
- `fast-xml-parser` - XML parsing
- `js-yaml` - YAML configuration handling
- `xmldom` - XML DOM manipulation
- `xpath` - XPath expression evaluation

### Development Dependencies
- `jest` - Testing framework
- `fast-check` - Property-based testing

## Configuration Files

### `package.json`
Node.js project configuration with:
- Dependencies
- Scripts
- Project metadata

### `jest.config.js`
Jest testing configuration:
- Test environment
- Coverage settings
- Test patterns

## Best Practices

### File Organization
1. Keep source code in `src/`
2. Keep tests in `test/`
3. Keep documentation in `docs/`
4. Keep helper scripts in `scripts/`
5. Keep generated files in their respective directories

### Naming Conventions
1. Use kebab-case for file names
2. Use camelCase for JavaScript variables
3. Use PascalCase for class names
4. Use UPPER_CASE for constants

### Documentation
1. Keep README.md concise and focused
2. Put detailed documentation in `docs/`
3. Update documentation when adding features
4. Include examples in documentation

### Code Organization
1. One module per file
2. Export classes and functions
3. Use ES6 modules (import/export)
4. Keep utilities in `src/utils/`

## Navigation

- [Back to README](../README.md)
- [Quick Reference](QUICK-REFERENCE.md)
- [Project Summary](PROJECT-SUMMARY.md)
- [CSV Coverage Guide](CSV-COVERAGE-GUIDE.md)
- [CSV Migration Summary](CSV-MIGRATION-SUMMARY.md)
