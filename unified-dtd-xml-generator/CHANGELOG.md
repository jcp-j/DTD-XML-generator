# Changelog

All notable changes to the Unified DTD XML Generator project will be documented in this file.

## [1.1.0] - 2026-02-19

### Changed
- **BREAKING**: Replaced Google Sheets integration with CSV-based coverage tracking
- Simplified coverage tracking command - removed `--credentials` and `--spreadsheet` parameters
- Updated CLI to use `--output` parameter for CSV file path (default: `coverage/coverage.csv`)
- Removed `googleapis` dependency from package.json

### Added
- CSV-based coverage tracking with incremental updates
- `updateCSV()` method in CoverageTracker class
- CSV parsing and formatting utilities (`_parseCSVLine()`, `_escapeCSVLine()`)
- Comprehensive CSV coverage guide (`docs/CSV-COVERAGE-GUIDE.md`)
- CSV migration summary document (`docs/CSV-MIGRATION-SUMMARY.md`)
- Batch coverage tracking scripts:
  - `scripts/track-all-dtds.bat` (Windows)
  - `scripts/track-all-dtds.sh` (Unix/Linux/Mac)
- CSV file path in customer reports

### Removed
- Google Sheets API integration
- `initialize()` method from CoverageTracker
- `updateSheet()` and related Google Sheets helper methods
- `googleapis` package dependency
- Google API credentials requirement

### Archived
- Moved `docs/GOOGLE-SHEETS-SETUP.md` to `docs/archive/`

### Documentation
- Updated README.md with CSV-based examples
- Updated PROJECT-STRUCTURE.md to reflect new file organization
- Added CSV-COVERAGE-GUIDE.md with comprehensive usage instructions
- Added CSV-MIGRATION-SUMMARY.md explaining the migration

### Benefits
- ✅ No external service dependencies
- ✅ No authentication required
- ✅ Works offline
- ✅ Simpler command-line interface
- ✅ Portable CSV files
- ✅ Easy to version control
- ✅ Can be imported into any spreadsheet tool

## [1.0.0] - 2026-02-18

### Added
- Initial release of Unified DTD XML Generator
- DTD parsing with entity resolution
- JSON schema generation
- YAML configuration generation
- XML test file generation
- Coverage tracking with Google Sheets
- Support for 5 DTD formats:
  - Elsevier: art570, book570, si570
  - ACS: ACSJournal-v103, ACSIssueToc-v100
- 100% element coverage for art570 (173 elements)
- Comprehensive configurations for all DTDs
- XML validation
- DTD analysis and reporting
- Command-line interface
- Helper scripts for batch processing
- Comprehensive documentation

### Features
- DTD-agnostic parsing
- Automatic config generation
- Probability-based element inclusion
- Template-based content generation
- Variable substitution
- Multi-DTD support
- Customer-specific reports
- Zero-tolerance validation

---

## Version History

- **1.1.0** (2026-02-19) - CSV-based coverage tracking
- **1.0.0** (2026-02-18) - Initial release with Google Sheets integration
