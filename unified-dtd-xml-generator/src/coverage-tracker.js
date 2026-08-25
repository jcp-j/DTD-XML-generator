import fs from 'fs';
import path from 'path';
import { DOMParser } from 'xmldom';
import glob from 'glob';
const { sync: globSync } = glob;
import { logger } from './utils/logger.js';

/**
 * CoverageTracker - Tracks element coverage across DTDs and saves to CSV
 */
export class CoverageTracker {
  constructor() {
    this.coverageData = new Map(); // Map<dtdName, Set<coveredElements>>
  }

  /**
   * Extract all element names from a schema
   * @param {Object} schema - Parsed DTD schema
   * @returns {Array<string>} Array of element names
   */
  extractElements(schema) {
    if (!schema || !schema.elements) {
      return [];
    }

    const elements = Object.keys(schema.elements).sort();
    logger.info(`Extracted ${elements.length} elements from schema`);
    return elements;
  }

  /**
   * Analyze XML files to find which elements are used
   * @param {Array<string>} xmlPaths - Array of XML file paths
   * @returns {Set<string>} Set of element names found in XML files
   */
  analyzeXMLFiles(xmlPaths) {
    const coveredElements = new Set();
    const parser = new DOMParser();

    // Expand any glob patterns in the paths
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

    for (const xmlPath of pathsToProcess) {
      try {
        const xmlContent = fs.readFileSync(xmlPath, 'utf8');
        const doc = parser.parseFromString(xmlContent, 'text/xml');

        // Extract all element names from the document
        this._extractElementNames(doc.documentElement, coveredElements);

        logger.info(`Analyzed ${xmlPath}: found ${coveredElements.size} unique elements so far`);
      } catch (error) {
        logger.error(`Error analyzing ${xmlPath}:`, error.message);
      }
    }

    logger.info(`Total unique elements found across all XML files: ${coveredElements.size}`);
    return coveredElements;
  }

  /**
   * Recursively extract element names from XML DOM
   * @param {Node} node - XML DOM node
   * @param {Set<string>} elements - Set to store element names
   * @private
   */
  _extractElementNames(node, elements) {
    if (node.nodeType === 1) { // Element node
      elements.add(node.nodeName);

      // Process child nodes
      if (node.childNodes) {
        for (let i = 0; i < node.childNodes.length; i++) {
          this._extractElementNames(node.childNodes[i], elements);
        }
      }
    }
  }

  /**
   * Calculate coverage statistics
   * @param {Array<string>} allElements - All elements from schema
   * @param {Set<string>} coveredElements - Elements found in XML
   * @returns {Object} Coverage statistics
   */
  calculateStatistics(allElements, coveredElements) {
    const total = allElements.length;
    const covered = allElements.filter(el => coveredElements.has(el)).length;
    const percentage = total > 0 ? ((covered / total) * 100).toFixed(2) : 0;
    const uncovered = allElements.filter(el => !coveredElements.has(el));

    const stats = {
      total,
      covered,
      uncovered: uncovered.length,
      percentage: parseFloat(percentage),
      uncoveredElements: uncovered
    };

    logger.info(`Coverage: ${covered}/${total} (${percentage}%)`);
    return stats;
  }

  /**
   * Update CSV file with coverage data
   * @param {string} csvPath - Path to CSV file
   * @param {string} dtdName - Name of the DTD (e.g., 'art570')
   * @param {Array<string>} allElements - All elements from schema
   * @param {Set<string>} coveredElements - Elements found in XML
   * @returns {Object} Update result
   */
  updateCSV(csvPath, dtdName, allElements, coveredElements) {
    try {
      // Validate and normalize the CSV path for cross-platform compatibility
      if (!csvPath || typeof csvPath !== 'string' || csvPath.trim() === '') {
        csvPath = path.join('coverage', 'coverage.csv');
        logger.warn(`No CSV path provided, using default: ${csvPath}`);
      }

      // Normalize path for cross-platform compatibility (Windows/Linux/macOS)
      csvPath = path.resolve(csvPath);

      // Store coverage data
      this.coverageData.set(dtdName, { allElements, coveredElements });

      // Read existing CSV if it exists
      let existingData = new Map();
      let dtdColumns = [];

      if (fs.existsSync(csvPath)) {
        const csvContent = fs.readFileSync(csvPath, 'utf8');
        const lines = csvContent.trim().split('\n');

        if (lines.length > 0) {
          // Parse header row
          const headers = this._parseCSVLine(lines[0]);
          dtdColumns = headers.slice(1); // Skip "Element" column

          // Parse data rows
          for (let i = 1; i < lines.length; i++) {
            const values = this._parseCSVLine(lines[i]);
            if (values.length > 0 && values[0]) {
              existingData.set(values[0], values.slice(1));
            }
          }
        }
      }

      // Add or update DTD column
      const dtdIndex = dtdColumns.indexOf(dtdName);
      if (dtdIndex === -1) {
        dtdColumns.push(dtdName);
      }

      // Collect all unique elements
      const allUniqueElements = new Set();
      existingData.forEach((_, element) => allUniqueElements.add(element));
      allElements.forEach(element => allUniqueElements.add(element));
      const sortedElements = Array.from(allUniqueElements).sort();

      // Build CSV content
      const csvLines = [];

      // Header row
      csvLines.push(this._escapeCSVLine(['Element', ...dtdColumns]));

      // Data rows
      for (const element of sortedElements) {
        const row = [element];

        for (const dtd of dtdColumns) {
          if (dtd === dtdName) {
            // Current DTD being updated
            row.push(coveredElements.has(element) ? '✓' : '');
          } else {
            // Existing DTD data
            const existingRow = existingData.get(element) || [];
            const existingDtdIndex = dtdColumns.indexOf(dtd);
            row.push(existingRow[existingDtdIndex] || '');
          }
        }

        csvLines.push(this._escapeCSVLine(row));
      }

      // Ensure directory exists
      const csvDir = path.dirname(csvPath);
      if (!fs.existsSync(csvDir)) {
        fs.mkdirSync(csvDir, { recursive: true });
      }

      // Write CSV file
      fs.writeFileSync(csvPath, csvLines.join('\n') + '\n', 'utf8');

      logger.info(`Successfully updated CSV file: ${csvPath}`);

      const stats = this.calculateStatistics(allElements, coveredElements);
      return {
        success: true,
        dtdName,
        stats,
        csvPath
      };
    } catch (error) {
      logger.error(`Failed to update CSV for ${dtdName}:`, error.message);
      throw error;
    }
  }

  /**
   * Parse a CSV line handling quoted values
   * @param {string} line - CSV line
   * @returns {Array<string>} Parsed values
   * @private
   */
  _parseCSVLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }

    values.push(current);
    return values;
  }

  /**
   * Escape and format a CSV line
   * @param {Array<string>} values - Values to escape
   * @returns {string} CSV line
   * @private
   */
  _escapeCSVLine(values) {
    return values.map(value => {
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }).join(',');
  }

  /**
   * Generate customer-specific documentation
   * @param {string} customerName - Customer name
   * @param {Object} coverageData - Coverage data with stats
   * @param {string} outputPath - Output file path
   */
  generateCustomerDoc(customerName, coverageData, outputPath) {
    // Validate and normalize the output path for cross-platform compatibility
    if (!outputPath || typeof outputPath !== 'string' || outputPath.trim() === '') {
      const safeCustomerName = (customerName || 'unknown').replace(/[^a-zA-Z0-9-_]/g, '-');
      const safeDtdName = (coverageData.dtdName || 'unknown').replace(/[^a-zA-Z0-9-_]/g, '-');
      outputPath = path.join('reports', `${safeCustomerName}-${safeDtdName}-coverage.md`);
      logger.warn(`No output path provided, using default: ${outputPath}`);
    }

    // Normalize path for cross-platform compatibility (Windows/Linux/macOS)
    outputPath = path.resolve(outputPath);

    const { dtdName, stats, allElements, coveredElements, csvPath } = coverageData;

    let doc = `# ${customerName} - DTD Coverage Report\n\n`;
    doc += `## DTD: ${dtdName}\n\n`;
    doc += `**Coverage Statistics:**\n`;
    doc += `- Total Elements: ${stats.total}\n`;
    doc += `- Covered Elements: ${stats.covered}\n`;
    doc += `- Coverage Percentage: ${stats.percentage}%\n`;
    doc += `- Uncovered Elements: ${stats.uncovered}\n\n`;

    if (csvPath) {
      doc += `**Coverage Data:**\n`;
      doc += `- CSV File: ${csvPath}\n\n`;
    }

    doc += `## Covered Elements (${stats.covered})\n\n`;
    const covered = allElements.filter(el => coveredElements.has(el));
    covered.forEach((el, idx) => {
      doc += `${idx + 1}. ${el}\n`;
    });

    if (stats.uncoveredElements.length > 0) {
      doc += `\n## Uncovered Elements (${stats.uncovered})\n\n`;
      stats.uncoveredElements.forEach((el, idx) => {
        doc += `${idx + 1}. ${el}\n`;
      });
    }

    doc += `\n---\n`;
    doc += `Generated: ${new Date().toISOString()}\n`;

    // Ensure directory exists
    const docDir = path.dirname(outputPath);
    if (!fs.existsSync(docDir)) {
      fs.mkdirSync(docDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, doc, 'utf8');
    logger.info(`Customer documentation generated: ${outputPath}`);
  }
}
