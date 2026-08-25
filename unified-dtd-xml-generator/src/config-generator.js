import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { logger } from './utils/logger.js';

/**
 * ConfigGenerator - Generates YAML configuration files from DTD schemas
 * Analyzes schema patterns and creates initial configuration templates
 */
export class ConfigGenerator {
  constructor() {
    this.commonPatterns = {
      author: ['author', 'creator', 'contributor'],
      title: ['title', 'heading', 'caption'],
      abstract: ['abstract', 'summary'],
      keywords: ['keyword', 'subject', 'term'],
      reference: ['reference', 'citation', 'bib'],
      section: ['section', 'div', 'part'],
      paragraph: ['para', 'p'],
      figure: ['figure', 'fig', 'graphic'],
      table: ['table', 'tbl'],
      list: ['list', 'item']
    };
  }

  /**
   * Generate configuration from schema
   * @param {object} schema - Parsed DTD schema
   * @param {object} options - Generation options
   * @returns {Promise<object>} - Configuration object
   */
  async generate(schema, options = {}) {
    try {
      logger.info(`Generating configuration for ${schema.metadata.dtdName}`);

      const patterns = this.analyzePatterns(schema);
      const namespaces = this.extractNamespaces(schema);
      const validation = this.analyzeValidation(schema);
      const mandatory = this.generateMandatorySection(schema, patterns, validation);
      const optional = this.generateOptionalSection(schema, patterns, validation);
      const fields = this.generateFieldsSection(schema, patterns);
      const attributes = this.generateAttributesSection(schema);

      const config = {
        namespaces,
        validation,
        mandatory,
        optional,
        fields,
        attributes
      };

      logger.info(`Configuration generated successfully`);
      logger.info(`Mandatory elements: ${Object.keys(mandatory).length}`);
      logger.info(`Optional elements: ${Object.keys(optional).length}`);

      return config;
    } catch (error) {
      logger.error(`Failed to generate configuration: ${error.message}`);
      throw error;
    }
  }

  /**
   * Analyze schema for element patterns
   * @param {object} schema - Schema object
   * @returns {object} - Pattern analysis results
   */
  analyzePatterns(schema) {
    const patterns = {
      authors: [],
      titles: [],
      abstracts: [],
      keywords: [],
      references: [],
      sections: [],
      figures: [],
      tables: [],
      lists: []
    };

    for (const elementName of Object.keys(schema.elements)) {
      const lowerName = elementName.toLowerCase();

      // Match against common patterns
      if (this.matchesPattern(lowerName, this.commonPatterns.author)) {
        patterns.authors.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.title)) {
        patterns.titles.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.abstract)) {
        patterns.abstracts.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.keywords)) {
        patterns.keywords.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.reference)) {
        patterns.references.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.section)) {
        patterns.sections.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.figure)) {
        patterns.figures.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.table)) {
        patterns.tables.push(elementName);
      }
      if (this.matchesPattern(lowerName, this.commonPatterns.list)) {
        patterns.lists.push(elementName);
      }
    }

    return patterns;
  }

  /**
   * Check if element name matches pattern
   * @param {string} elementName - Element name
   * @param {Array} patterns - Pattern keywords
   * @returns {boolean} - True if matches
   */
  matchesPattern(elementName, patterns) {
    return patterns.some(pattern => elementName.includes(pattern));
  }

  /**
   * Extract namespaces from schema
   * @param {object} schema - Schema object
   * @returns {object} - Namespace definitions
   */
  extractNamespaces(schema) {
    return schema.namespaces || {};
  }

  /**
   * Generate mandatory elements section
   * @param {object} schema - Schema object
   * @param {object} patterns - Pattern analysis
   * @returns {object} - Mandatory configuration
   */
  analyzeValidation(schema) {
    const validation = {};

    for (const [elementName, elementDef] of Object.entries(schema.elements || {})) {
      if (elementDef && elementDef.validation) {
        validation[elementName] = elementDef.validation;
      }
    }

    return validation;
  }

  generateMandatorySection(schema, patterns, validation = {}) {
    const mandatory = {};

    for (const [elementName, elementDef] of Object.entries(schema.elements || {})) {
      const elementValidation = validation[elementName] || {};
      const requiredChildren = elementValidation.requiredChildren || [];

      for (const childName of requiredChildren) {
        const childDef = schema.elements[childName];
        mandatory[childName] = {
          min: 1,
          max: 1,
          content: {
            template: this.generateTemplate(childDef, childName),
            source: 'dtd-validation'
          }
        };
      }
    }

    // Add author groups if found
    if (patterns.authors.length > 0) {
      const authorElement = patterns.authors[0];
      mandatory[authorElement] = {
        min: 1,
        max: 1,
        content: {
          template: this.generateTemplate(schema.elements[authorElement], authorElement),
          sampleData: this.generateSampleData(authorElement),
          source: 'pattern-match'
        }
      };
    }

    // Add title if found
    if (patterns.titles.length > 0) {
      const titleElement = patterns.titles[0];
      mandatory[titleElement] = {
        min: 1,
        max: 1,
        content: {
          template: this.generateTemplate(schema.elements[titleElement], titleElement),
          values: [
            'Sample Title 1',
            'Sample Title 2',
            'Sample Title 3'
          ],
          source: 'pattern-match'
        }
      };
    }

    // Add sections if found
    if (patterns.sections.length > 0) {
      const sectionElement = patterns.sections[0];
      mandatory[sectionElement] = {
        min: 1,
        max: 1,
        content: {
          template_file: true,
          templates: [
            'templates/section-template-1.xml',
            'templates/section-template-2.xml'
          ],
          source: 'pattern-match'
        }
      };
    }

    return mandatory;
  }

  /**
   * Generate optional elements section
   * @param {object} schema - Schema object
   * @param {object} patterns - Pattern analysis
   * @returns {object} - Optional configuration
   */
  generateOptionalSection(schema, patterns, validation = {}) {
    const optional = {};

    for (const [elementName, elementDef] of Object.entries(schema.elements || {})) {
      const elementValidation = validation[elementName] || {};
      const optionalChildren = elementValidation.optionalChildren || [];

      for (const childName of optionalChildren) {
        const childDef = schema.elements[childName];
        optional[childName] = {
          probability: 0.5,
          content: {
            template: this.generateTemplate(childDef, childName),
            source: 'dtd-validation'
          }
        };
      }
    }

    // Add abstract if found
    if (patterns.abstracts.length > 0) {
      const abstractElement = patterns.abstracts[0];
      optional[abstractElement] = {
        probability: 0.9,
        content: {
          template: this.generateTemplate(schema.elements[abstractElement], abstractElement),
          values: [
            'This is a sample abstract text.',
            'Another sample abstract for testing.'
          ],
          source: 'pattern-match'
        }
      };
    }

    // Add keywords if found
    if (patterns.keywords.length > 0) {
      const keywordElement = patterns.keywords[0];
      optional[keywordElement] = {
        probability: 0.8,
        content: {
          template: this.generateTemplate(schema.elements[keywordElement], keywordElement),
          values: [
            'keyword1',
            'keyword2',
            'keyword3'
          ],
          source: 'pattern-match'
        }
      };
    }

    // Add figures if found
    if (patterns.figures.length > 0) {
      const figureElement = patterns.figures[0];
      optional[figureElement] = {
        probability: 0.7,
        content: {
          template: this.generateTemplate(schema.elements[figureElement], figureElement),
          source: 'pattern-match'
        }
      };
    }

    // Add tables if found
    if (patterns.tables.length > 0) {
      const tableElement = patterns.tables[0];
      optional[tableElement] = {
        probability: 0.6,
        content: {
          template: this.generateTemplate(schema.elements[tableElement], tableElement),
          source: 'pattern-match'
        }
      };
    }

    return optional;
  }

  /**
   * Generate fields section for XPath value injection
   * @param {object} schema - Schema object
   * @param {object} patterns - Pattern analysis
   * @returns {Array} - Fields configuration
   */
  generateFieldsSection(schema, patterns) {
    const fields = [];

    // Add title fields
    if (patterns.titles.length > 0) {
      fields.push({
        xpath: `//${patterns.titles[0]}`,
        values: [
          'Sample Title 1',
          'Sample Title 2',
          'Sample Title 3'
        ]
      });
    }

    // Add abstract fields
    if (patterns.abstracts.length > 0) {
      fields.push({
        xpath: `//${patterns.abstracts[0]}`,
        values: [
          'This is a sample abstract.',
          'Another sample abstract.'
        ]
      });
    }

    return fields;
  }

  /**
   * Generate attributes section
   * @param {object} schema - Schema object
   * @returns {object} - Attributes configuration
   */
  generateAttributesSection(schema) {
    const attributes = {};

    // Extract common attributes from schema
    for (const [elementName, attrList] of Object.entries(schema.attributes)) {
      if (Array.isArray(attrList) && attrList.length > 0) {
        const elementAttrs = {};

        for (const attr of attrList) {
          if (attr.default && attr.default !== '#REQUIRED' && attr.default !== '#IMPLIED') {
            // Use default value from DTD
            elementAttrs[attr.name] = attr.default.replace(/['"]/g, '');
          } else if (attr.required) {
            // Generate sample value for required attributes
            elementAttrs[attr.name] = this.generateAttributeValue(attr.name, attr.type);
          }
        }

        if (Object.keys(elementAttrs).length > 0) {
          attributes[elementName] = elementAttrs;
        }
      }
    }

    return attributes;
  }

  /**
   * Generate attribute value based on name and type
   * @param {string} name - Attribute name
   * @param {string} type - Attribute type
   * @returns {string} - Sample value
   */
  generateAttributeValue(name, type) {
    const lowerName = name.toLowerCase();

    if (lowerName.includes('id')) return 'id1';
    if (lowerName.includes('type')) return 'default';
    if (lowerName.includes('lang')) return 'en';
    if (lowerName.includes('year')) return '2024';
    if (lowerName.includes('version')) return '1.0';

    return 'value';
  }

  /**
   * Generate template structure for element
   * @param {object} elementDef - Element definition
   * @param {string} elementName - Element name
   * @returns {string} - Template string
   */
  generateTemplate(elementDef, elementName) {
    if (!elementDef) {
      return `<${elementName}>{content}</${elementName}>`;
    }

    if (elementDef.type === 'pcdata') {
      return `<${elementName}>{content}</${elementName}>`;
    }

    if (elementDef.type === 'empty') {
      return `<${elementName}/>`;
    }

    // For complex elements, create a basic template
    let template = `<${elementName}>`;
    
    if (elementDef.children && elementDef.children.length > 0) {
      template += '\n';
      for (const child of elementDef.children.slice(0, 3)) { // Limit to first 3 children
        if (!child.startsWith('%') && !child.startsWith('#')) {
          template += `  <${child}>{${child}}</${child}>\n`;
        }
      }
    } else {
      template += '{content}';
    }

    template += `</${elementName}>`;
    return template;
  }

  /**
   * Generate sample data for element
   * @param {string} elementName - Element name
   * @returns {object} - Sample data
   */
  generateSampleData(elementName) {
    const lowerName = elementName.toLowerCase();

    if (lowerName.includes('author')) {
      return {
        firstNames: ['John', 'Jane', 'Alice', 'Bob'],
        lastNames: ['Doe', 'Smith', 'Johnson', 'Williams'],
        emails: ['author1@example.com', 'author2@example.com']
      };
    }

    if (lowerName.includes('affiliation')) {
      return {
        organizations: ['University A', 'Institute B', 'Company C'],
        cities: ['New York', 'London', 'Tokyo'],
        countries: ['USA', 'UK', 'Japan']
      };
    }

    return {};
  }

  /**
   * Save configuration to YAML file
   * @param {object} config - Configuration object
   * @param {string} outputPath - Output file path
   * @param {boolean} overwrite - Allow overwriting existing file
   * @returns {Promise<void>}
   */
  async saveConfig(config, outputPath, overwrite = false) {
    try {
      // Check if file exists
      if (fs.existsSync(outputPath) && !overwrite) {
        throw new Error(`Configuration file already exists: ${outputPath}. Use --overwrite flag to replace.`);
      }

      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const yamlContent = yaml.dump(config, {
        indent: 2,
        lineWidth: 120,
        noRefs: true
      });

      fs.writeFileSync(outputPath, yamlContent, 'utf8');
      logger.info(`Configuration saved to: ${outputPath}`);
    } catch (error) {
      logger.error(`Failed to save configuration: ${error.message}`);
      throw error;
    }
  }
}

export default ConfigGenerator;
