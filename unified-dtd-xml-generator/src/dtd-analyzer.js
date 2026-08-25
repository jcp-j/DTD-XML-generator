import fs from 'fs';
import path from 'path';
import { DTDParser } from './dtd-parser.js';
import { logger } from './utils/logger.js';

/**
 * DTDAnalyzer - Deep analysis of DTD structure and dependencies
 * Provides element hierarchy, supporting file mapping, and style attribute identification
 */
export class DTDAnalyzer {
  constructor() {
    this.parser = new DTDParser();
  }

  /**
   * Analyze DTD structure
   * @param {string} dtdPath - Path to the DTD file
   * @param {object} options - Analysis options
   * @returns {Promise<object>} - Analysis results
   */
  async analyze(dtdPath, options = {}) {
    try {
      logger.info(`Analyzing DTD file: ${dtdPath}`);

      // First parse the DTD to get schema
      const schema = await this.parser.parse(dtdPath, options);

      // Perform deep analysis
      const supportingFiles = this.identifySupportingFiles(schema);
      const hierarchy = this.extractHierarchy(schema);
      const styleAttributes = this.identifyStyleAttributes(schema);
      const elementFileMap = this.mapElementsToFiles(schema, supportingFiles);
      const statistics = this.calculateStatistics(schema);

      const analysis = {
        metadata: schema.metadata,
        supportingFiles,
        hierarchy,
        styleAttributes,
        elementFileMap,
        statistics,
        schema // Include full schema for reference
      };

      logger.info(`Analysis complete for ${schema.metadata.dtdName}`);
      logger.info(`Total elements: ${statistics.totalElements}`);
      logger.info(`Root elements: ${statistics.rootElements}`);
      logger.info(`Max depth: ${statistics.maxDepth}`);

      return analysis;
    } catch (error) {
      logger.error(`Failed to analyze DTD: ${error.message}`);
      throw error;
    }
  }

  /**
   * Identify supporting files
   * @param {object} schema - DTD schema
   * @returns {Array} - Supporting file information
   */
  identifySupportingFiles(schema) {
    const files = [];

    for (const filePath of schema.metadata.supportingFiles) {
      const fileName = path.basename(filePath);
      const fileType = path.extname(filePath);
      
      files.push({
        path: filePath,
        name: fileName,
        type: fileType,
        purpose: this.inferFilePurpose(fileName)
      });
    }

    return files;
  }

  /**
   * Infer the purpose of a supporting file based on its name
   * @param {string} fileName - File name
   * @returns {string} - Inferred purpose
   */
  inferFilePurpose(fileName) {
    const lowerName = fileName.toLowerCase();

    if (lowerName.includes('common')) return 'Common element definitions';
    if (lowerName.includes('bib') || lowerName.includes('reference')) return 'Bibliography/reference elements';
    if (lowerName.includes('math')) return 'Mathematical notation';
    if (lowerName.includes('table')) return 'Table structures';
    if (lowerName.includes('aff')) return 'Affiliation structures';
    if (lowerName.includes('iso')) return 'ISO standard entities';
    if (lowerName.includes('char') || lowerName.includes('ent')) return 'Character entities';

    return 'Supporting definitions';
  }

  /**
   * Extract element hierarchy
   * @param {object} schema - DTD schema
   * @returns {object} - Hierarchical element structure
   */
  extractHierarchy(schema) {
    const hierarchy = {};
    const processed = new Set();

    // Build parent-child relationships
    for (const [elementName, elementDef] of Object.entries(schema.elements)) {
      if (!hierarchy[elementName]) {
        hierarchy[elementName] = {
          name: elementName,
          children: [],
          parents: [],
          depth: 0,
          isRoot: schema.rootElements.includes(elementName)
        };
      }

      if (elementDef.children && Array.isArray(elementDef.children)) {
        for (const childName of elementDef.children) {
          // Skip entity references and special markers
          if (childName.startsWith('%') || childName.startsWith('#')) {
            continue;
          }

          if (!hierarchy[childName]) {
            hierarchy[childName] = {
              name: childName,
              children: [],
              parents: [],
              depth: 0,
              isRoot: false
            };
          }

          // Add child relationship
          if (!hierarchy[elementName].children.includes(childName)) {
            hierarchy[elementName].children.push(childName);
          }

          // Add parent relationship
          if (!hierarchy[childName].parents.includes(elementName)) {
            hierarchy[childName].parents.push(elementName);
          }
        }
      }
    }

    // Calculate depths
    this.calculateDepths(hierarchy, schema.rootElements);

    return hierarchy;
  }

  /**
   * Calculate element depths in hierarchy
   * @param {object} hierarchy - Element hierarchy
   * @param {Array} rootElements - Root element names
   */
  calculateDepths(hierarchy, rootElements) {
    const visited = new Set();

    const calculateDepth = (elementName, currentDepth) => {
      if (visited.has(elementName)) {
        return; // Prevent infinite loops
      }

      visited.add(elementName);

      const element = hierarchy[elementName];
      if (!element) return;

      element.depth = Math.max(element.depth, currentDepth);

      for (const childName of element.children) {
        calculateDepth(childName, currentDepth + 1);
      }
    };

    // Start from root elements
    for (const rootName of rootElements) {
      if (hierarchy[rootName]) {
        calculateDepth(rootName, 0);
      }
    }
  }

  /**
   * Identify inline style attributes
   * @param {object} schema - DTD schema
   * @returns {object} - Style attribute mappings
   */
  identifyStyleAttributes(schema) {
    const styleAttributes = {};
    const styleKeywords = ['style', 'class', 'align', 'valign', 'width', 'height', 'color', 'font', 'size'];

    for (const [elementName, attrList] of Object.entries(schema.attributes)) {
      const styleAttrs = [];

      if (Array.isArray(attrList)) {
        for (const attr of attrList) {
          const attrNameLower = attr.name.toLowerCase();
          
          // Check if attribute name contains style-related keywords
          const isStyleAttr = styleKeywords.some(keyword => attrNameLower.includes(keyword));
          
          if (isStyleAttr) {
            styleAttrs.push({
              name: attr.name,
              type: attr.type,
              required: attr.required,
              default: attr.default
            });
          }
        }
      }

      if (styleAttrs.length > 0) {
        styleAttributes[elementName] = styleAttrs;
      }
    }

    return styleAttributes;
  }

  /**
   * Map elements to supporting files
   * @param {object} schema - DTD schema
   * @param {Array} supportingFiles - Supporting file information
   * @returns {object} - Element to file mappings
   */
  mapElementsToFiles(schema, supportingFiles) {
    const elementFileMap = {};

    // For now, we'll mark all elements as coming from the main DTD
    // In a more sophisticated implementation, we would track which
    // entity file each element was defined in during parsing
    for (const elementName of Object.keys(schema.elements)) {
      elementFileMap[elementName] = {
        definedIn: schema.metadata.dtdPath,
        supportingFiles: schema.metadata.supportingFiles
      };
    }

    return elementFileMap;
  }

  /**
   * Calculate statistics
   * @param {object} schema - DTD schema
   * @returns {object} - Statistics
   */
  calculateStatistics(schema) {
    const elements = Object.keys(schema.elements);
    const attributes = Object.keys(schema.attributes);

    // Count element types
    let emptyElements = 0;
    let pcdataElements = 0;
    let complexElements = 0;

    for (const elementDef of Object.values(schema.elements)) {
      if (elementDef.type === 'empty') {
        emptyElements++;
      } else if (elementDef.type === 'pcdata') {
        pcdataElements++;
      } else {
        complexElements++;
      }
    }

    // Find max depth
    let maxDepth = 0;
    const hierarchy = this.extractHierarchy(schema);
    for (const element of Object.values(hierarchy)) {
      maxDepth = Math.max(maxDepth, element.depth);
    }

    return {
      totalElements: elements.length,
      totalAttributes: attributes.length,
      rootElements: schema.rootElements.length,
      emptyElements,
      pcdataElements,
      complexElements,
      maxDepth,
      namespaces: Object.keys(schema.namespaces).length,
      supportingFiles: schema.metadata.supportingFiles.length
    };
  }

  /**
   * Generate analysis report
   * @param {object} analysisResults - Analysis results
   * @param {string} outputPath - Output path
   * @returns {Promise<void>}
   */
  async generateReport(analysisResults, outputPath) {
    try {
      const report = this.formatReport(analysisResults);
      
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(outputPath, report, 'utf8');
      logger.info(`Analysis report saved to: ${outputPath}`);
    } catch (error) {
      logger.error(`Failed to generate report: ${error.message}`);
      throw error;
    }
  }

  /**
   * Format analysis report as markdown
   * @param {object} analysis - Analysis results
   * @returns {string} - Formatted report
   */
  formatReport(analysis) {
    const { metadata, supportingFiles, hierarchy, styleAttributes, statistics } = analysis;

    let report = `# DTD Analysis Report: ${metadata.dtdName}\n\n`;
    report += `**Generated:** ${new Date().toISOString()}\n\n`;
    report += `**Source DTD:** ${metadata.dtdPath}\n\n`;

    // Statistics
    report += `## Statistics\n\n`;
    report += `- Total Elements: ${statistics.totalElements}\n`;
    report += `- Total Attributes: ${statistics.totalAttributes}\n`;
    report += `- Root Elements: ${statistics.rootElements}\n`;
    report += `- Empty Elements: ${statistics.emptyElements}\n`;
    report += `- PCDATA Elements: ${statistics.pcdataElements}\n`;
    report += `- Complex Elements: ${statistics.complexElements}\n`;
    report += `- Maximum Depth: ${statistics.maxDepth}\n`;
    report += `- Namespaces: ${statistics.namespaces}\n`;
    report += `- Supporting Files: ${statistics.supportingFiles}\n\n`;

    // Supporting Files
    if (supportingFiles.length > 0) {
      report += `## Supporting Files\n\n`;
      for (const file of supportingFiles) {
        report += `- **${file.name}** (${file.type})\n`;
        report += `  - Path: ${file.path}\n`;
        report += `  - Purpose: ${file.purpose}\n\n`;
      }
    }

    // Root Elements
    report += `## Root Elements\n\n`;
    for (const rootName of analysis.schema.rootElements) {
      const element = hierarchy[rootName];
      if (element) {
        report += `- **${rootName}**\n`;
        report += `  - Children: ${element.children.length}\n`;
        if (element.children.length > 0 && element.children.length <= 10) {
          report += `  - Direct children: ${element.children.join(', ')}\n`;
        }
        report += `\n`;
      }
    }

    // Style Attributes
    if (Object.keys(styleAttributes).length > 0) {
      report += `## Elements with Style Attributes\n\n`;
      for (const [elementName, attrs] of Object.entries(styleAttributes)) {
        report += `- **${elementName}**\n`;
        for (const attr of attrs) {
          report += `  - ${attr.name} (${attr.type})${attr.required ? ' [REQUIRED]' : ''}\n`;
        }
        report += `\n`;
      }
    }

    // Element Hierarchy (top 20 elements by depth)
    report += `## Element Hierarchy (Top 20 by Depth)\n\n`;
    const sortedElements = Object.values(hierarchy)
      .sort((a, b) => b.depth - a.depth)
      .slice(0, 20);

    for (const element of sortedElements) {
      report += `- **${element.name}** (depth: ${element.depth})\n`;
      report += `  - Parents: ${element.parents.length > 0 ? element.parents.join(', ') : 'None (root)'}\n`;
      report += `  - Children: ${element.children.length}\n\n`;
    }

    return report;
  }
}

export default DTDAnalyzer;
