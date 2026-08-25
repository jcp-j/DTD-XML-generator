#!/usr/bin/env node

import { DTDParser } from './dtd-parser.js';
import { DTDAnalyzer } from './dtd-analyzer.js';
import { ConfigGenerator } from './config-generator.js';
import { XMLGenerator } from './xml-generator.js';
import { CoverageTracker } from './coverage-tracker.js';
import { Validator } from './validator.js';
import { DtdValidationRules } from './dtd-validation-rules.js';
import { logger } from './utils/logger.js';
import yaml from 'js-yaml';
import path from 'path';
import fs from 'fs';

/**
 * Unified CLI for DTD XML Generator
 */

const commands = {
  parse: parseDTD,
  analyze: analyzeDTD,
  'generate-config': generateConfig,
  'generate-xml': generateXML,
  'track-coverage': trackCoverage,
  'list-rules': listValidationRules,
  'export-rules': exportValidationRules,
  validate: validateXML,
  help: showHelp
};

async function parseDTD(args) {
  if (args.length === 0) {
    logger.error('Missing DTD file path');
    console.log('Usage: node src/unified-cli.js parse <dtd-file-path>');
    process.exit(1);
  }

  const dtdPath = args[0];
  const parser = new DTDParser();

  try {
    const schema = await parser.parse(dtdPath);
    
    // Generate output path
    const dtdName = path.basename(dtdPath, '.dtd');
    const outputPath = `schemas/${dtdName}-schema.json`;

    await parser.saveSchema(schema, outputPath);

    console.log('\n✅ DTD parsed successfully!');
    console.log(`📄 Schema saved to: ${outputPath}`);
    console.log(`📊 Elements found: ${Object.keys(schema.elements).length}`);
    console.log(`📋 Attribute lists: ${Object.keys(schema.attributes).length}`);
    console.log(`🌐 Namespaces: ${Object.keys(schema.namespaces).length}`);
    console.log(`📁 Supporting files: ${schema.metadata.supportingFiles.length}`);
    
    if (schema.rootElements.length > 0) {
      console.log(`🌳 Root elements: ${schema.rootElements.join(', ')}`);
    }
  } catch (error) {
    logger.error(`Failed to parse DTD: ${error.message}`);
    process.exit(1);
  }
}

async function analyzeDTD(args) {
  if (args.length === 0) {
    logger.error('Missing DTD file path');
    console.log('Usage: node src/unified-cli.js analyze <dtd-file-path>');
    process.exit(1);
  }

  const dtdPath = args[0];
  const analyzer = new DTDAnalyzer();

  try {
    const analysis = await analyzer.analyze(dtdPath);
    
    // Generate output path
    const dtdName = path.basename(dtdPath, '.dtd');
    const reportPath = `reports/${dtdName}-analysis.md`;

    await analyzer.generateReport(analysis, reportPath);

    console.log('\n✅ DTD analyzed successfully!');
    console.log(`📄 Report saved to: ${reportPath}`);
    console.log(`\n📊 Statistics:`);
    console.log(`   Total Elements: ${analysis.statistics.totalElements}`);
    console.log(`   Root Elements: ${analysis.statistics.rootElements}`);
    console.log(`   Max Depth: ${analysis.statistics.maxDepth}`);
    console.log(`   Supporting Files: ${analysis.statistics.supportingFiles}`);
    console.log(`   Style Attributes: ${Object.keys(analysis.styleAttributes).length} elements`);
  } catch (error) {
    logger.error(`Failed to analyze DTD: ${error.message}`);
    process.exit(1);
  }
}

async function generateConfig(args) {
  if (args.length === 0) {
    logger.error('Missing schema file path');
    console.log('Usage: node src/unified-cli.js generate-config <schema-file> [--overwrite]');
    process.exit(1);
  }

  const schemaPath = args[0];
  const overwrite = args.includes('--overwrite');

  if (!fs.existsSync(schemaPath)) {
    logger.error(`Schema file not found: ${schemaPath}`);
    process.exit(1);
  }

  try {
    // Load schema
    const schemaContent = fs.readFileSync(schemaPath, 'utf8');
    const schema = JSON.parse(schemaContent);

    const generator = new ConfigGenerator();
    const config = await generator.generate(schema);

    // Generate output path
    const schemaName = path.basename(schemaPath, '-schema.json');
    const outputPath = `configs/${schemaName}-config.yml`;

    await generator.saveConfig(config, outputPath, overwrite);

    console.log('\n✅ Configuration generated successfully!');
    console.log(`📄 Config saved to: ${outputPath}`);
    console.log(`\n📊 Configuration Summary:`);
    console.log(`   Namespaces: ${Object.keys(config.namespaces).length}`);
    console.log(`   Mandatory elements: ${Object.keys(config.mandatory).length}`);
    console.log(`   Optional elements: ${Object.keys(config.optional).length}`);
    console.log(`   Field mappings: ${config.fields.length}`);
    console.log(`   Attribute defaults: ${Object.keys(config.attributes).length}`);
  } catch (error) {
    logger.error(`Failed to generate configuration: ${error.message}`);
    process.exit(1);
  }
}

async function generateXML(args) {
  if (args.length < 2) {
    logger.error('Missing required arguments');
    console.log('Usage: node src/unified-cli.js generate-xml <schema-file> <config-file> [--count N] [--output DIR]');
    process.exit(1);
  }

  const schemaPath = args[0];
  const configPath = args[1];

  // Parse options
  let count = 5;
  let outputDir = 'output';

  for (let i = 2; i < args.length; i++) {
    if (args[i] === '--count' && i + 1 < args.length) {
      count = parseInt(args[i + 1]);
      i++;
    } else if (args[i] === '--output' && i + 1 < args.length) {
      outputDir = args[i + 1];
      i++;
    }
  }

  // Validate files exist
  if (!fs.existsSync(schemaPath)) {
    logger.error(`Schema file not found: ${schemaPath}`);
    process.exit(1);
  }

  if (!fs.existsSync(configPath)) {
    logger.error(`Config file not found: ${configPath}`);
    process.exit(1);
  }

  try {
    // Load schema and config
    const schemaContent = fs.readFileSync(schemaPath, 'utf8');
    const schema = JSON.parse(schemaContent);

    const configContent = fs.readFileSync(configPath, 'utf8');
    const config = yaml.load(configContent);

    // Generate XML files
    const generator = new XMLGenerator();
    const generatedFiles = await generator.generate(schema, config, {
      count,
      output: outputDir,
      pretty: true
    });

    console.log('\n✅ XML files generated successfully!');
    console.log(`📁 Output directory: ${outputDir}`);
    console.log(`📄 Files generated: ${generatedFiles.length}`);
    console.log(`\n📋 Generated files:`);
    for (const file of generatedFiles) {
      console.log(`   - ${path.basename(file)}`);
    }
  } catch (error) {
    logger.error(`Failed to generate XML: ${error.message}`);
    process.exit(1);
  }
}

async function trackCoverage(args) {
  if (args.length < 2) {
    logger.error('Missing required arguments');
    console.log('Usage: node src/unified-cli.js track-coverage <schema-file> <xml-files...> [--output <csv-file>] [--customer <name>]');
    process.exit(1);
  }

  const schemaPath = args[0];
  let xmlFiles = [];
  let csvPath = 'coverage/coverage.csv';
  let customerName = null;

  // Parse arguments
  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--output' && i + 1 < args.length) {
      csvPath = args[i + 1];
      i++;
    } else if (args[i] === '--customer' && i + 1 < args.length) {
      customerName = args[i + 1];
      i++;
    } else if (!args[i].startsWith('--')) {
      xmlFiles.push(args[i]);
    }
  }

  if (xmlFiles.length === 0) {
    logger.error('No XML files specified');
    process.exit(1);
  }

  if (!fs.existsSync(schemaPath)) {
    logger.error(`Schema file not found: ${schemaPath}`);
    process.exit(1);
  }

  try {
    // Load schema
    const schemaContent = fs.readFileSync(schemaPath, 'utf8');
    const schema = JSON.parse(schemaContent);

    // Initialize coverage tracker
    const tracker = new CoverageTracker();

    // Extract elements from schema
    const allElements = tracker.extractElements(schema);

    // Analyze XML files
    const coveredElements = tracker.analyzeXMLFiles(xmlFiles);

    // Calculate statistics
    const stats = tracker.calculateStatistics(allElements, coveredElements);

    // Update CSV file
    const dtdName = path.basename(schemaPath, '-schema.json');
    const result = tracker.updateCSV(csvPath, dtdName, allElements, coveredElements);

    console.log('\n✅ Coverage tracking completed!');
    console.log(`\n📊 Coverage Statistics for ${dtdName}:`);
    console.log(`   Total Elements: ${stats.total}`);
    console.log(`   Covered Elements: ${stats.covered}`);
    console.log(`   Coverage: ${stats.percentage}%`);
    console.log(`   Uncovered: ${stats.uncovered}`);
    console.log(`\n📄 CSV file: ${csvPath}`);

    // Generate customer documentation if requested
    if (customerName) {
      const docPath = `reports/${customerName}-${dtdName}-coverage.md`;
      tracker.generateCustomerDoc(customerName, {
        dtdName,
        stats,
        allElements,
        coveredElements,
        csvPath
      }, docPath);
      console.log(`📄 Customer documentation: ${docPath}`);
    }

    if (stats.uncoveredElements.length > 0 && stats.uncoveredElements.length <= 20) {
      console.log(`\n⚠️  Uncovered elements:`);
      stats.uncoveredElements.forEach(el => console.log(`   - ${el}`));
    }
  } catch (error) {
    logger.error(`Failed to track coverage: ${error.message}`);
    process.exit(1);
  }
}

async function listValidationRules(args) {
  if (args.length === 0) {
    logger.error('Missing schema file path');
    console.log('Usage: node src/unified-cli.js list-rules <schema-file> [--output <report-file>]');
    process.exit(1);
  }

  const schemaPath = args[0];
  let outputPath = null;

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--output' && i + 1 < args.length) {
      outputPath = args[i + 1];
      i++;
    }
  }

  if (!fs.existsSync(schemaPath)) {
    logger.error(`Schema file not found: ${schemaPath}`);
    process.exit(1);
  }

  try {
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    const validationRules = new DtdValidationRules(schema);
    const summary = validationRules.summarize();
    const dtdName = path.basename(schemaPath, '-schema.json');

    if (!outputPath) {
      outputPath = `reports/${dtdName}-validation-rules.md`;
    }

    validationRules.saveReport(outputPath);

    console.log('\n✅ DTD validation rules extracted!');
    console.log(`📄 Report saved to: ${outputPath}`);
    console.log(`\n📊 Summary:`);
    console.log(`   Total Elements: ${summary.totalElements}`);
    console.log(`   Elements with Required Children: ${summary.elementsWithRequired}`);
    console.log(`   Elements with Optional Children: ${summary.elementsWithOptional}`);

    if (schema.rootElements?.length > 0) {
      console.log(`\n🌳 Document element rules:`);
      const documentRoots = [
        'article',
        'simple-article',
        'book-review',
        'issue',
        'toc',
        'acs-article'
      ].filter((name) => validationRules.getRulesForElement(name));

      const rootsToShow = documentRoots.length > 0 ? documentRoots : schema.rootElements.slice(0, 3);

      for (const rootName of rootsToShow) {
        const rule = validationRules.getRulesForElement(rootName);
        if (!rule) {
          continue;
        }
        console.log(`   ${rootName}:`);
        console.log(`     Required: ${rule.required.map((r) => r.name).join(', ') || '(none)'}`);
        console.log(`     Optional: ${rule.optional.map((r) => r.name).join(', ') || '(none)'}`);
      }
    }
  } catch (error) {
    logger.error(`Failed to list validation rules: ${error.message}`);
    process.exit(1);
  }
}

async function exportValidationRules(args) {
  if (args.length === 0) {
    logger.error('Missing schema file path');
    console.log('Usage: node src/unified-cli.js export-rules <schema-file> [--format json|csv] [--output <file>]');
    process.exit(1);
  }

  const schemaPath = args[0];
  let format = 'json';
  let outputPath = null;

  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--format' && i + 1 < args.length) {
      format = args[i + 1].toLowerCase();
      i++;
    } else if (args[i] === '--output' && i + 1 < args.length) {
      outputPath = args[i + 1];
      i++;
    }
  }

  if (!fs.existsSync(schemaPath)) {
    logger.error(`Schema file not found: ${schemaPath}`);
    process.exit(1);
  }

  if (!['json', 'csv'].includes(format)) {
    logger.error(`Unsupported format: ${format}. Use json or csv.`);
    process.exit(1);
  }

  try {
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    const validationRules = new DtdValidationRules(schema);
    const dtdName = path.basename(schemaPath, '-schema.json');
    const rows = validationRules.listAllRules();

    if (!outputPath) {
      outputPath = `reports/${dtdName}-validation-rules.${format}`;
    }

    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    if (format === 'json') {
      const payload = {
        metadata: {
          dtdName,
          generatedAt: new Date().toISOString(),
          totalElements: rows.length
        },
        rules: rows
      };
      fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2), 'utf8');
    } else {
      const header = [
        'element',
        'contentModel',
        'requiredChildren',
        'optionalChildren',
        'requiredAttributes',
        'optionalAttributes'
      ];

      const escapeCsv = (value) => {
        const text = String(value ?? '');
        if (text.includes(',') || text.includes('"') || text.includes('\n')) {
          return `"${text.replace(/"/g, '""')}"`;
        }
        return text;
      };

      const csvRows = rows.map((row) => [
        row.element,
        row.contentModel || '',
        row.required.join('|'),
        row.optional.join('|'),
        row.requiredAttributes.join('|'),
        row.optionalAttributes.join('|')
      ]);

      const csv = [header, ...csvRows]
        .map((cols) => cols.map(escapeCsv).join(','))
        .join('\n');

      fs.writeFileSync(outputPath, `${csv}\n`, 'utf8');
    }

    const summary = validationRules.summarize();
    console.log('\n✅ Validation rules exported!');
    console.log(`📄 Output file: ${outputPath}`);
    console.log(`📦 Format: ${format.toUpperCase()}`);
    console.log(`📊 Total Elements: ${summary.totalElements}`);
    console.log(`   Elements with Required Children: ${summary.elementsWithRequired}`);
    console.log(`   Elements with Optional Children: ${summary.elementsWithOptional}`);
  } catch (error) {
    logger.error(`Failed to export validation rules: ${error.message}`);
    process.exit(1);
  }
}

async function validateXML(args) {
  if (args.length === 0) {
    logger.error('Missing XML file paths');
    console.log('Usage: node src/unified-cli.js validate <xml-files...> [--report <output-file>]');
    process.exit(1);
  }

  let xmlFiles = [];
  let reportPath = null;
  let schemaPath = null;
  let rootOnly = false;

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--report' && i + 1 < args.length) {
      reportPath = args[i + 1];
      i++;
    } else if (args[i] === '--schema' && i + 1 < args.length) {
      schemaPath = args[i + 1];
      i++;
    } else if (args[i] === '--root-only') {
      rootOnly = true;
    } else if (!args[i].startsWith('--')) {
      xmlFiles.push(args[i]);
    }
  }

  if (xmlFiles.length === 0) {
    logger.error('No XML files specified');
    process.exit(1);
  }

  try {
    let schema = null;
    if (schemaPath) {
      if (!fs.existsSync(schemaPath)) {
        logger.error(`Schema file not found: ${schemaPath}`);
        process.exit(1);
      }
      schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    }

    const validator = new Validator();
    const results = await validator.validate(xmlFiles, { schema, rootOnly });

    console.log('\n✅ Validation completed!');
    console.log(`\n📊 Summary:`);
    console.log(`   Total Files: ${results.totalFiles}`);
    console.log(`   Valid Files: ${results.validFiles} ✅`);
    console.log(`   Invalid Files: ${results.invalidFiles} ❌`);
    console.log(`   Success Rate: ${((results.validFiles / results.totalFiles) * 100).toFixed(2)}%`);
    if (schema) {
      console.log(`   DTD Schema: ${path.basename(schemaPath)}`);
      if (rootOnly) {
        console.log(`   Validation Scope: root element only`);
      }
    }

    // Show details for each file
    console.log(`\n📋 File Details:`);
    for (const file of results.files) {
      const status = file.isValid ? '✅' : '❌';
      const fileName = path.basename(file.file);
      console.log(`   ${status} ${fileName}`);
      
      if (file.statistics) {
        console.log(`      Elements: ${file.statistics.totalElements} (${file.statistics.uniqueElementCount} unique)`);
        console.log(`      Attributes: ${file.statistics.totalAttributes}`);
        console.log(`      Max Depth: ${file.statistics.depth}`);
      }
      
      if (file.errors.length > 0) {
        console.log(`      Errors: ${file.errors.length}`);
        file.errors.slice(0, 3).forEach(err => {
          console.log(`        - ${err.message}`);
        });
        if (file.errors.length > 3) {
          console.log(`        ... and ${file.errors.length - 3} more`);
        }
      }

      if (file.dtdValidation) {
        console.log(`      DTD Compliance: ${file.dtdValidation.isValid ? '✅' : '❌'}`);
      }
    }

    // Generate report if requested
    if (reportPath) {
      validator.generateReport(results, reportPath);
      console.log(`\n📄 Report saved to: ${reportPath}`);
    }

    // Exit with error code if any files are invalid
    if (results.invalidFiles > 0) {
      process.exit(1);
    }
  } catch (error) {
    logger.error(`Validation failed: ${error.message}`);
    process.exit(1);
  }
}

function showHelp() {
  console.log(`
Unified DTD XML Generator CLI

Usage:
  node src/unified-cli.js <command> [options]

Commands:
  parse <dtd-file>                           Parse a DTD file and generate JSON schema
  analyze <dtd-file>                         Analyze DTD structure and generate report
  generate-config <schema-file>              Generate YAML configuration from schema
                  [--overwrite]              Overwrite existing config file
  generate-xml <schema-file> <config-file>   Generate XML test files
               [--count N]                   Number of files to generate (default: 5)
               [--output DIR]                Output directory (default: output)
  list-rules <schema-file>                   List required/optional DTD elements
             [--output <file>]               Report output (default: reports/{dtd}-validation-rules.md)
  export-rules <schema-file>                 Export required/optional DTD rules to JSON or CSV
               [--format json|csv]           Output format (default: json)
               [--output <file>]             Output file (default: reports/{dtd}-validation-rules.<format>)
  validate <xml-files...>                    Validate XML files for well-formedness
           [--schema <schema-file>]          Validate against DTD element rules
           [--root-only]                     Validate only the document root element
           [--report <file>]                 Generate validation report
  track-coverage <schema-file> <xml-files...> Track element coverage in CSV file
                 [--output <file>]           CSV output file (default: coverage/coverage.csv)
                 [--customer <name>]         Generate customer-specific report
  help                                       Show this help message

Examples:
  # Full workflow
  node src/unified-cli.js parse ../Elseveir-DTD/art570/art570.dtd
  node src/unified-cli.js generate-config schemas/art570-schema.json
  node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config.yml --count 10

  # Validation rules from DTD schema
  node src/unified-cli.js list-rules schemas/art570-schema.json

  # Export validation rules from DTD schema
  node src/unified-cli.js export-rules schemas/art570-schema.json --format json
  node src/unified-cli.js export-rules schemas/art570-schema.json --format csv --output reports/art570-validation-rules.csv

  # Validation
  node src/unified-cli.js validate output/art570/*.xml --schema schemas/art570-schema.json --report reports/validation.md

  # Analysis
  node src/unified-cli.js analyze ../Elseveir-DTD/art570/art570.dtd

  # Coverage tracking
  node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml \\
    --output coverage/coverage.csv --customer Elsevier
  `);
}

// Main execution
const args = process.argv.slice(2);
const command = args[0] || 'help';
const commandArgs = args.slice(1);

if (commands[command]) {
  commands[command](commandArgs);
} else {
  logger.error(`Unknown command: ${command}`);
  showHelp();
  process.exit(1);
}
