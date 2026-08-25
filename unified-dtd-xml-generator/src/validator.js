import fs from 'fs';
import path from 'path';
import { DOMParser } from 'xmldom';
import glob from 'glob';
const { sync: globSync } = glob;
import { DtdValidationRules } from './dtd-validation-rules.js';
import { logger } from './utils/logger.js';

/**
 * Validator - Validates XML files for well-formedness and coverage
 */
export class Validator {
  constructor() {
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Validate multiple XML files
   * @param {Array<string>} xmlPaths - Array of XML file paths
   * @param {Object} options - Validation options
   * @returns {Object} Validation results
   */
  async validate(xmlPaths, options = {}) {
    // expand any glob patterns in the provided paths (PowerShell does not glob)
    let pathsToProcess = [];
    for (const p of xmlPaths) {
      if (typeof p !== 'string') continue;
      if (p.includes('*') || p.includes('?')) {
        const matches = globSync(p);
        if (matches.length === 0) {
          logger.warn(`Glob pattern did not match any files: ${p}`);
        }
        pathsToProcess.push(...matches);
      } else {
        pathsToProcess.push(p);
      }
    }
    // remove duplicates
    pathsToProcess = Array.from(new Set(pathsToProcess));

    const results = {
      totalFiles: pathsToProcess.length,
      validFiles: 0,
      invalidFiles: 0,
      files: []
    };

    for (const xmlPath of pathsToProcess) {
      try {
        const fileResult = await this.validateFile(xmlPath, options);
        results.files.push(fileResult);
        
        if (fileResult.isValid) {
          results.validFiles++;
        } else {
          results.invalidFiles++;
        }
      } catch (error) {
        logger.error(`Error validating ${xmlPath}:`, error.message);
        results.files.push({
          file: xmlPath,
          isValid: false,
          errors: [{ message: error.message }],
          warnings: []
        });
        results.invalidFiles++;
      }
    }

    logger.info(`Validation complete: ${results.validFiles}/${results.totalFiles} files valid`);
    return results;
  }

  /**
   * Validate a single XML file
   * @param {string} xmlPath - XML file path
   * @param {Object} options - Validation options
   * @returns {Object} Validation result
   */
  async validateFile(xmlPath, options = {}) {
    const result = {
      file: xmlPath,
      isValid: true,
      errors: [],
      warnings: [],
      statistics: {},
      dtdValidation: null
    };

    // Read XML content
    const xmlContent = fs.readFileSync(xmlPath, 'utf8');

    // Check well-formedness
    const wellFormednessResult = this.checkWellFormedness(xmlContent);
    result.errors.push(...wellFormednessResult.errors);
    result.warnings.push(...wellFormednessResult.warnings);

    // Collect statistics
    if (wellFormednessResult.doc) {
      result.statistics = this.collectStatistics(wellFormednessResult.doc);
    }

    // DTD schema validation when schema is provided
    if (options.schema && wellFormednessResult.doc) {
      const validationRules = new DtdValidationRules(options.schema);
      const rootElement =
        options.rootElement ||
        wellFormednessResult.doc.documentElement?.nodeName ||
        this.resolveDocumentRoot(options.schema);

      const dtdResult = validationRules.validateDocument(wellFormednessResult.doc, rootElement, {
        rootOnly: options.rootOnly === true
      });
      result.dtdValidation = dtdResult;

      for (const issue of dtdResult.issues) {
        const entry = {
          type: issue.type,
          message: issue.message,
          severity: issue.severity
        };

        if (issue.severity === 'error') {
          result.errors.push(entry);
        } else {
          result.warnings.push(entry);
        }
      }
    }

    // Check if valid
    result.isValid = result.errors.length === 0;

    return result;
  }

  /**
   * Check XML well-formedness
   * @param {string} xmlContent - XML content
   * @returns {Object} Well-formedness check result
   */
  checkWellFormedness(xmlContent) {
    const errors = [];
    const warnings = [];
    let doc = null;

    // Custom error handler
    const errorHandler = {
      warning: (msg) => {
        warnings.push({
          type: 'warning',
          message: msg
        });
      },
      error: (msg) => {
        errors.push({
          type: 'error',
          message: msg,
          severity: 'error'
        });
      },
      fatalError: (msg) => {
        errors.push({
          type: 'fatal',
          message: msg,
          severity: 'fatal'
        });
      }
    };

    try {
      const parser = new DOMParser({
        errorHandler: errorHandler
      });
      
      doc = parser.parseFromString(xmlContent, 'text/xml');

      // Check for parse errors in the document
      if (doc.documentElement.nodeName === 'parsererror') {
        errors.push({
          type: 'fatal',
          message: 'XML parsing failed',
          severity: 'fatal'
        });
      }
    } catch (error) {
      errors.push({
        type: 'fatal',
        message: `Parse exception: ${error.message}`,
        severity: 'fatal'
      });
    }

    return { doc, errors, warnings };
  }

  /**
   * Collect statistics from XML document
   * @param {Document} doc - XML DOM document
   * @returns {Object} Statistics
   */
  collectStatistics(doc) {
    const stats = {
      totalElements: 0,
      uniqueElements: new Set(),
      totalAttributes: 0,
      depth: 0
    };

    const traverse = (node, currentDepth = 0) => {
      if (node.nodeType === 1) { // Element node
        stats.totalElements++;
        stats.uniqueElements.add(node.nodeName);
        stats.depth = Math.max(stats.depth, currentDepth);

        // Count attributes
        if (node.attributes) {
          stats.totalAttributes += node.attributes.length;
        }

        // Traverse children
        if (node.childNodes) {
          for (let i = 0; i < node.childNodes.length; i++) {
            traverse(node.childNodes[i], currentDepth + 1);
          }
        }
      }
    };

    if (doc.documentElement) {
      traverse(doc.documentElement, 0);
    }

    stats.uniqueElementCount = stats.uniqueElements.size;
    stats.uniqueElements = Array.from(stats.uniqueElements).sort();

    return stats;
  }

  /**
   * Resolve the most likely document root from a schema.
   * @param {object} schema - DTD schema
   * @returns {string|null}
   */
  resolveDocumentRoot(schema) {
    const candidates = [
      'article',
      'simple-article',
      'book-review',
      'issue',
      'toc',
      'acs-article'
    ];

    for (const name of candidates) {
      if (schema.elements?.[name]) {
        return name;
      }
    }

    return schema.rootElements?.[0] || null;
  }

  /**
   * Validate against DTD (basic check)
   * @param {string} xmlContent - XML content
   * @param {string} dtdPath - DTD file path
   * @returns {Object} DTD validation result
   */
  validateAgainstDTD(xmlContent, dtdPath) {
    // Note: Full DTD validation requires external tools
    // This is a basic implementation that checks for DOCTYPE declaration
    
    const result = {
      hasDoctypeDeclaration: false,
      doctypeInfo: null,
      errors: [],
      warnings: []
    };

    // Check for DOCTYPE declaration
    const doctypeMatch = xmlContent.match(/<!DOCTYPE\s+(\w+)\s+PUBLIC\s+"([^"]+)"\s+"([^"]+)"/);
    
    if (doctypeMatch) {
      result.hasDoctypeDeclaration = true;
      result.doctypeInfo = {
        rootElement: doctypeMatch[1],
        publicId: doctypeMatch[2],
        systemId: doctypeMatch[3]
      };
    } else {
      result.warnings.push({
        type: 'warning',
        message: 'No DOCTYPE declaration found'
      });
    }

    // Check if DTD file exists
    if (dtdPath && !fs.existsSync(dtdPath)) {
      result.warnings.push({
        type: 'warning',
        message: `DTD file not found: ${dtdPath}`
      });
    }

    return result;
  }

  /**
   * Validate inline styles
   * @param {Document} doc - XML DOM document
   * @param {Object} styleRules - Style validation rules
   * @returns {Object} Style validation result
   */
  validateInlineStyles(doc, styleRules = {}) {
    const result = {
      totalStyleAttributes: 0,
      validStyles: 0,
      invalidStyles: 0,
      errors: []
    };

    const checkStyles = (node) => {
      if (node.nodeType === 1 && node.attributes) {
        for (let i = 0; i < node.attributes.length; i++) {
          const attr = node.attributes[i];
          if (attr.name === 'style' || attr.name.includes('style')) {
            result.totalStyleAttributes++;
            
            // Basic style validation
            if (styleRules.allowedProperties) {
              const styleValue = attr.value;
              const properties = styleValue.split(';').map(p => p.trim().split(':')[0]);
              
              for (const prop of properties) {
                if (prop && !styleRules.allowedProperties.includes(prop)) {
                  result.invalidStyles++;
                  result.errors.push({
                    element: node.nodeName,
                    attribute: attr.name,
                    message: `Invalid style property: ${prop}`
                  });
                } else if (prop) {
                  result.validStyles++;
                }
              }
            } else {
              result.validStyles++;
            }
          }
        }

        // Traverse children
        if (node.childNodes) {
          for (let i = 0; i < node.childNodes.length; i++) {
            checkStyles(node.childNodes[i]);
          }
        }
      }
    };

    if (doc.documentElement) {
      checkStyles(doc.documentElement);
    }

    return result;
  }

  /**
   * Analyze element coverage
   * @param {Array<Document>} docs - Array of XML DOM documents
   * @param {Object} schema - DTD schema
   * @returns {Object} Coverage analysis
   */
  analyzeCoverage(docs, schema) {
    const allElements = Object.keys(schema.elements || {}).sort();
    const coveredElements = new Set();

    // Extract elements from all documents
    for (const doc of docs) {
      this._extractElements(doc.documentElement, coveredElements);
    }

    const covered = allElements.filter(el => coveredElements.has(el));
    const uncovered = allElements.filter(el => !coveredElements.has(el));

    const coverage = {
      total: allElements.length,
      covered: covered.length,
      uncovered: uncovered.length,
      percentage: allElements.length > 0 ? ((covered.length / allElements.length) * 100).toFixed(2) : 0,
      coveredElements: covered,
      uncoveredElements: uncovered
    };

    return coverage;
  }

  /**
   * Extract element names from document
   * @param {Node} node - XML node
   * @param {Set} elements - Set to store element names
   * @private
   */
  _extractElements(node, elements) {
    if (node && node.nodeType === 1) {
      elements.add(node.nodeName);
      
      if (node.childNodes) {
        for (let i = 0; i < node.childNodes.length; i++) {
          this._extractElements(node.childNodes[i], elements);
        }
      }
    }
  }

  /**
   * Generate validation report
   * @param {Object} results - Validation results
   * @param {string} outputPath - Output file path
   */
  generateReport(results, outputPath) {
    let report = '# XML Validation Report\n\n';
    report += `**Generated**: ${new Date().toISOString()}\n\n`;
    report += `## Summary\n\n`;
    report += `- Total Files: ${results.totalFiles}\n`;
    report += `- Valid Files: ${results.validFiles}\n`;
    report += `- Invalid Files: ${results.invalidFiles}\n`;
    report += `- Success Rate: ${((results.validFiles / results.totalFiles) * 100).toFixed(2)}%\n\n`;

    report += `## File Details\n\n`;

    for (const file of results.files) {
      report += `### ${path.basename(file.file)}\n\n`;
      report += `- **Status**: ${file.isValid ? '✅ Valid' : '❌ Invalid'}\n`;
      
      if (file.statistics) {
        report += `- **Total Elements**: ${file.statistics.totalElements}\n`;
        report += `- **Unique Elements**: ${file.statistics.uniqueElementCount}\n`;
        report += `- **Total Attributes**: ${file.statistics.totalAttributes}\n`;
        report += `- **Max Depth**: ${file.statistics.depth}\n`;
      }

      if (file.errors.length > 0) {
        report += `\n**Errors** (${file.errors.length}):\n`;
        file.errors.forEach((error, idx) => {
          report += `${idx + 1}. ${error.message}\n`;
        });
      }

      if (file.dtdValidation) {
        report += `\n**DTD Compliance**: ${file.dtdValidation.isValid ? '✅ Valid' : '❌ Invalid'}\n`;
        if (file.dtdValidation.issues.length > 0) {
          report += `- DTD Issues: ${file.dtdValidation.issues.length}\n`;
        }
      }

      if (file.warnings.length > 0) {
        report += `\n**Warnings** (${file.warnings.length}):\n`;
        file.warnings.forEach((warning, idx) => {
          report += `${idx + 1}. ${warning.message}\n`;
        });
      }

      report += '\n';
    }

    fs.writeFileSync(outputPath, report, 'utf8');
    logger.info(`Validation report generated: ${outputPath}`);
  }
}
