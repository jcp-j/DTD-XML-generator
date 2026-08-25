import fs from 'fs';
import path from 'path';
import { DOMParser, XMLSerializer } from 'xmldom';
import xpath from 'xpath';
import { DtdValidationRules } from './dtd-validation-rules.js';
import { logger } from './utils/logger.js';

/**
 * XMLGenerator - Generates XML test files from schema and configuration
 * Supports namespaces, mandatory/optional elements, templates, and XPath value injection
 */
export class XMLGenerator {
  constructor() {
    this.idCounters = {};
    this.select = xpath.useNamespaces({});
    this.validationRules = null;
  }

  /**
   * Generate XML files
   * @param {object} schema - DTD schema
   * @param {object} config - YAML configuration
   * @param {object} options - Generation options
   * @returns {Promise<Array<string>>} - Paths to generated files
   */
  async generate(schema, config, options = {}) {
    try {
      const count = options.count || 5;
      const outputDir = options.output || 'output';
      const pretty = options.pretty !== false;

      logger.info(`Generating ${count} XML files for ${schema.metadata.dtdName}`);

      this.validationRules = new DtdValidationRules(schema);
      const rootElement = config.root?.element || schema.rootElements?.[0];

      // Create output directory
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const generatedFiles = [];

      for (let i = 1; i <= count; i++) {
        // Reset ID counters for each file
        this.idCounters = {};

        // Create XML document
        const doc = this.createStructure(schema, config);

        // Apply namespaces
        this.applyNamespaces(doc, config.namespaces || {});

        // Populate mandatory elements
        this.populateMandatory(doc, config.mandatory || {});

        // Populate optional elements based on probability
        this.populateOptional(doc, config.optional || {});

        // Enforce validation metadata from generated config so required and
        // optional children are represented in each output document.
        this.enforceValidationRules(doc, schema, config);

        // Apply XPath-based value injection
        this.applyFieldValues(doc, config.fields || []);

        // Replace placeholder text with realistic content before saving
        this.replacePlaceholderText(doc.documentElement);

        // Enforce DTD required children and validate structure
        this.applySchemaRules(doc, schema, config, rootElement);

        // Generate output path
        const fileName = `${schema.metadata.dtdName}-test-${i}.xml`;
        const outputPath = path.join(outputDir, fileName);

        // Save XML
        await this.saveXML(doc, outputPath, pretty);
        generatedFiles.push(outputPath);

        logger.debug(`Generated file ${i}/${count}: ${fileName}`);
      }

      logger.info(`Successfully generated ${count} XML files in ${outputDir}`);
      return generatedFiles;
    } catch (error) {
      logger.error(`Failed to generate XML: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create XML structure from schema
   * @param {object} schema - Schema object
   * @param {object} config - Configuration object
   * @returns {Document} - XML DOM document
   */
  createStructure(schema, config) {
    // Get root element from config or schema
    const rootElement = config.root?.element || schema.rootElements[0] || Object.keys(schema.elements)[0];

    // Create XML with DOCTYPE if specified
    let xmlString = `<?xml version="1.0" encoding="UTF-8"?>\n`;

    if (config.root?.doctype) {
      xmlString += config.root.doctype + '\n';
    }

    xmlString += `<${rootElement}`;

    // Add root attributes
    if (config.root?.attributes) {
      for (const [key, value] of Object.entries(config.root.attributes)) {
        xmlString += ` ${key}="${value}"`;
      }
    }

    xmlString += `></${rootElement}>`;

    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');

    return doc;
  }

  /**
   * Apply namespaces to XML document
   * @param {Document} doc - XML document
   * @param {object} namespaces - Namespace definitions
   * @returns {Document} - Updated document
   */
  applyNamespaces(doc, namespaces) {
    const root = doc.documentElement;

    for (const [prefix, uri] of Object.entries(namespaces)) {
      root.setAttribute(`xmlns:${prefix}`, uri);
    }

    return doc;
  }

  /**
   * Populate mandatory elements
   * @param {Document} doc - XML document
   * @param {object} mandatoryConfig - Mandatory element config
   * @returns {Document} - Updated document
   */
  populateMandatory(doc, mandatoryConfig) {
    const root = doc.documentElement;
    const rootName = root?.nodeName;

    for (const [elementName, config] of Object.entries(mandatoryConfig)) {
      const { min, max } = this.resolveCardinality(rootName, elementName, config.min, config.max);
      const count = this.randomInt(min, max);

      for (let i = 0; i < count; i++) {
        // If content has a template, the template should include the element wrapper
        // So we expand the template directly without creating an outer element
        if (config.content && config.content.template) {
          const expandedTemplate = this.expandComplexTemplate(config.content.template, config.content);
          const parser = new DOMParser();
          const tempDoc = parser.parseFromString(`<root>${expandedTemplate}</root>`, 'text/xml');

          // Copy children from template directly to root
          const children = tempDoc.documentElement.childNodes;
          for (let j = 0; j < children.length; j++) {
            const importedNode = doc.importNode(children[j], true);
            root.appendChild(importedNode);
          }
        } else {
          // For non-template content, create element normally
          const element = this.createComplexElement(doc, elementName, config.content);
          root.appendChild(element);
        }
      }
    }

    return doc;
  }

  /**
   * Create a complex element with nested content
   * @param {Document} doc - XML document
   * @param {string} elementName - Element name
   * @param {object} content - Content configuration
   * @returns {Element} - Created element
   */
  createComplexElement(doc, elementName, content) {
    const element = doc.createElement(elementName);

    if (!content) {
      return element;
    }

    // Handle template-based content
    if (content.template) {
      const expandedTemplate = this.expandComplexTemplate(content.template, content);
      const parser = new DOMParser();
      const tempDoc = parser.parseFromString(`<root>${expandedTemplate}</root>`, 'text/xml');

      // Copy children from template
      const children = tempDoc.documentElement.childNodes;
      for (let i = 0; i < children.length; i++) {
        const importedNode = doc.importNode(children[i], true);
        element.appendChild(importedNode);
      }

      // When template exists, return early to avoid duplication
      return element;
    }

    // Handle nested child elements (like ce:figure, ce:table inside ce:floats)
    // This only runs when there's NO template
    for (const [childKey, childConfig] of Object.entries(content)) {
      if (childKey === 'template' || childKey === 'template_file' || childKey === 'templates') {
        continue;
      }

      // Check if this is a nested element configuration
      if (typeof childConfig === 'object' && (childConfig.min !== undefined || childConfig.template)) {
        const childMin = childConfig.min || 0;
        const childMax = childConfig.max || childMin;
        const childCount = this.randomInt(childMin, childMax);

        for (let i = 0; i < childCount; i++) {
          // If the child has a template, expand it directly without creating a wrapper
          if (childConfig.template) {
            const expandedTemplate = this.expandComplexTemplate(childConfig.template, childConfig);
            const parser = new DOMParser();
            const tempDoc = parser.parseFromString(`<root>${expandedTemplate}</root>`, 'text/xml');

            // Copy children from template
            const children = tempDoc.documentElement.childNodes;
            for (let j = 0; j < children.length; j++) {
              const importedNode = doc.importNode(children[j], true);
              element.appendChild(importedNode);
            }
          } else {
            // No template, create element recursively
            const childElement = this.createComplexElement(doc, childKey, childConfig);
            element.appendChild(childElement);
          }
        }
      }
    }

    return element;
  }

  /**
   * Expand complex template with nested placeholders
   * @param {string} template - Template string
   * @param {object} content - Content configuration
   * @returns {string} - Expanded template
   */
  expandComplexTemplate(template, content) {
    let expanded = template;

    // Replace {id} and similar counter placeholders
    expanded = expanded.replace(/\{id\}/g, () => this.generateId(''));
    expanded = expanded.replace(/\{captionId\}/g, () => this.generateId('000'));
    expanded = expanded.replace(/\{paraId\}/g, () => this.generateId('000'));
    expanded = expanded.replace(/\{altId\}/g, () => this.generateId('000'));
    expanded = expanded.replace(/\{authorId\}/g, () => this.generateId(''));
    expanded = expanded.replace(/\{affiliationId\}/g, () => this.generateId(''));
    expanded = expanded.replace(/\{crossRefId\}/g, () => this.generateId(''));
    expanded = expanded.replace(/\{emailId\}/g, () => this.generateId(''));
    expanded = expanded.replace(/\{sourceId\}/g, () => this.generateId(''));
    expanded = expanded.replace(/\{affLabel\}/g, () => String.fromCharCode(97 + this.randomInt(0, 25))); // a-z
    expanded = expanded.replace(/\{sectionLabel\}/g, () => this.randomInt(1, 20).toString());

    // Handle nested element arrays (like {authors}, {affiliations}, {keywords}, {references})
    for (const [key, value] of Object.entries(content)) {
      if (typeof value === 'object' && value.template && (value.min !== undefined || value.max !== undefined)) {
        const nestedMin = value.min || 1;
        const nestedMax = value.max || nestedMin;
        const nestedCount = this.randomInt(nestedMin, nestedMax);

        // Special handling for references to ensure sequential numbering
        if (key === 'references') {
          // Reset reference counter for each bibliography
          if (!this.idCounters['bibref']) {
            this.idCounters['bibref'] = 1;
          }

          let nestedContent = '';
          for (let i = 0; i < nestedCount; i++) {
            // Replace {id} in reference template with sequential reference number
            const refNum = this.idCounters['bibref']++;
            let refTemplate = value.template;

            // Replace all {id} occurrences with the sequential reference number
            refTemplate = refTemplate.replace(/\{id\}/g, refNum.toString());

            // Expand the rest of the template
            nestedContent += this.expandComplexTemplate(refTemplate, value) + '\n';
          }

          const placeholder = `{${key}}`;
          expanded = expanded.replace(new RegExp(placeholder, 'g'), nestedContent);
        } else {
          // Normal handling for other nested elements
          let nestedContent = '';
          for (let i = 0; i < nestedCount; i++) {
            nestedContent += this.expandComplexTemplate(value.template, value) + '\n';
          }

          const placeholder = `{${key}}`;
          expanded = expanded.replace(new RegExp(placeholder, 'g'), nestedContent);
        }
      }
    }

    // Replace data placeholders with random values from arrays
    // Look for keys that end with 's' (plural) and their singular forms
    const processedKeys = new Set();

    for (const [key, values] of Object.entries(content)) {
      if (Array.isArray(values) && values.length > 0) {
        // Try both the key as-is and without trailing 's'
        const singularKey = key.endsWith('s') ? key.slice(0, -1) : key;

        // Replace plural form
        const pluralRegex = new RegExp(`\\{${key}\\}`, 'g');
        expanded = expanded.replace(pluralRegex, () => this.selectRandom(values));
        processedKeys.add(key);

        // Replace singular form
        const singularRegex = new RegExp(`\\{${singularKey}\\}`, 'g');
        expanded = expanded.replace(singularRegex, () => this.selectRandom(values));
        processedKeys.add(singularKey);
      }
    }

    // Replace remaining placeholders with domain-aware content instead of literal sample text.
    expanded = expanded.replace(/\{(\w+)\}/g, (_, key) => {
      if (processedKeys.has(key)) {
        return `{${key}}`; // Already processed, keep placeholder
      }
      return this.getFallbackValueForKey(key);
    });

    return expanded;
  }

  /**
   * Generate realistic fallback values for unresolved placeholders.
   * @param {string} key - Placeholder key name
   * @returns {string} - Realistic value
   */
  getFallbackValueForKey(key) {
    const normalized = key.toLowerCase();

    if (normalized.includes('doi')) {
      return this.selectRandom([
        '10.1021/jacs.2024.00001',
        '10.1016/j.atmosenv.2024.120041',
        '10.1039/d4sc00012a'
      ]);
    }

    if (normalized.includes('pii')) {
      return this.selectRandom([
        'S1352-2310(24)00041-3',
        'S0890-5096(24)00042-0',
        'S0009-2614(24)00099-7'
      ]);
    }

    if (normalized.includes('issn')) {
      return '1352-2310';
    }

    if (normalized.includes('isbn')) {
      return '978-0-12-345678-9';
    }

    if (normalized.includes('email') || normalized.includes('e-mail')) {
      return this.selectRandom([
        'editorial@acs.org',
        'corresponding.author@university.edu',
        'research.office@institute.org'
      ]);
    }

    if (normalized.includes('url') || normalized.includes('href') || normalized.includes('link')) {
      return this.selectRandom([
        'https://doi.org/10.1021/jacs.2024.00001',
        'https://www.example.org/research/2024',
        'https://arxiv.org/abs/2401.01234'
      ]);
    }

    if (normalized.includes('year')) {
      return this.selectRandom(['2023', '2024', '2025']);
    }

    if (normalized.includes('month') && normalized.includes('name')) {
      return this.selectRandom(['January', 'March', 'September']);
    }

    if (normalized.includes('month')) {
      return this.selectRandom(['01', '03', '06', '09']);
    }

    if (normalized.includes('day')) {
      return this.selectRandom(['15', '22', '08', '17']);
    }

    if (normalized.includes('volume')) {
      return this.selectRandom(['145', '146', '147']);
    }

    if (normalized.includes('issue')) {
      return this.selectRandom(['1', '2', '3', '4']);
    }

    if (normalized.includes('fpage') || normalized.includes('lpage') || normalized.includes('page')) {
      return this.selectRandom(['1001', '2045', '3120', '4567']);
    }

    if (normalized.includes('label') || normalized.includes('number')) {
      return this.selectRandom(['1', '2', '3', '4']);
    }

    if (normalized.includes('title') || normalized.includes('headline') || normalized.includes('head')) {
      return this.selectRandom([
        'Advances in Sustainable Catalysis',
        'Mechanistic Studies of Molecular Interactions',
        'Computational Design of Functional Materials'
      ]);
    }

    if (normalized.includes('subtitle') || normalized.includes('caption') || normalized.includes('summary')) {
      return this.selectRandom([
        'A multidisciplinary perspective on recent developments',
        'Insights from experimental and computational studies',
        'Relevance to modern materials research'
      ]);
    }

    if (normalized.includes('author') || normalized.includes('given') || normalized.includes('surname') || normalized.includes('name')) {
      return this.selectRandom([
        'Chen',
        'Martinez',
        'Patel',
        'Rodriguez'
      ]);
    }

    if (normalized.includes('city')) {
      return this.selectRandom(['Washington', 'Boston', 'Berlin', 'Singapore']);
    }

    if (normalized.includes('state') || normalized.includes('country') || normalized.includes('region')) {
      return this.selectRandom(['United States', 'Germany', 'Japan', 'Canada']);
    }

    if (normalized.includes('org') || normalized.includes('institution') || normalized.includes('publisher') || normalized.includes('aff')) {
      return this.selectRandom([
        'American Chemical Society',
        'National Research Institute',
        'Center for Advanced Materials'
      ]);
    }

    if (normalized.includes('subject') || normalized.includes('topic') || normalized.includes('keyword') || normalized.includes('category')) {
      return this.selectRandom([
        'organic synthesis',
        'catalysis',
        'materials science',
        'atmospheric chemistry'
      ]);
    }

    if (normalized.includes('text') || normalized.includes('para') || normalized.includes('note')) {
      return this.selectRandom([
        'The experimental evidence supports the proposed mechanism and highlights the practical relevance of the study.',
        'These findings provide a strong basis for further investigation and future applications.',
        'The results indicate that the reported approach is robust under realistic operating conditions.'
      ]);
    }

    return this.selectRandom([
      'Advanced analytical methods for contemporary research',
      'Experimental validation of the proposed framework',
      'Practical implications for future applications'
    ]);
  }

  /**
   * Populate optional elements based on probability
   * @param {Document} doc - XML document
   * @param {object} optionalConfig - Optional element config
   * @returns {Document} - Updated document
   */
  populateOptional(doc, optionalConfig) {
    const root = doc.documentElement;

    for (const [elementName, config] of Object.entries(optionalConfig)) {
      const probability = config.probability || 0.5;

      // Decide whether to include this optional element
      if (Math.random() < probability) {
        // Determine the parent element - use xpath selector or default to root
        let parentElement = root;
        if (config.parent) {
          try {
            const parentSelector = config.parent;
            // Use XPath to find the parent element
            const xpathResult = xpath.select(parentSelector, doc);
            if (xpathResult && xpathResult.length > 0) {
              parentElement = xpathResult[0];
            } else {
              // If xpath parent not found, try simple tag lookup
              const tagElements = doc.getElementsByTagName(parentSelector.replace(/^\/\//, ''));
              if (tagElements && tagElements.length > 0) {
                parentElement = tagElements[0];
              }
            }
          } catch (e) {
            // If xpath fails, fall back to root
            console.warn(`Warning: Could not find parent "${config.parent}" for ${elementName}, using root`);
          }
        }

        // If content has a template, expand it directly
        if (config.content && config.content.template) {
          const expandedTemplate = this.expandComplexTemplate(config.content.template, config.content);
          const parser = new DOMParser();
          const tempDoc = parser.parseFromString(`<root>${expandedTemplate}</root>`, 'text/xml');

          // Copy children from template to the parent element
          const children = tempDoc.documentElement.childNodes;
          for (let i = 0; i < children.length; i++) {
            const importedNode = doc.importNode(children[i], true);
            parentElement.appendChild(importedNode);
          }
        } else {
          // For non-template content, create element normally
          const element = this.createElement(doc, elementName, config.content);
          parentElement.appendChild(element);
        }
      }
    }

    return doc;
  }

  /**
   * Enforce validation metadata from config on the document root.
   * @param {Document} doc - XML document
   * @param {object} schema - DTD schema
   * @param {object} config - YAML configuration
   * @returns {Document} - Updated document
   */
  enforceValidationRules(doc, schema, config) {
    const root = doc.documentElement;
    const validation = config.validation || {};
    const rootValidation = validation[root.nodeName] || {};

    const requiredChildren = rootValidation.requiredChildren || [];
    const optionalChildren = rootValidation.optionalChildren || [];

    for (const childName of requiredChildren) {
      if (!root.getElementsByTagName(childName).length) {
        const childConfig = config.mandatory?.[childName] || config.optional?.[childName] || {};
        const element = this.createValidationElement(doc, childName, childConfig, schema);
        root.appendChild(element);
      }
    }

    for (const childName of optionalChildren) {
      if (!root.getElementsByTagName(childName).length) {
        const probability = config.optional?.[childName]?.probability || 0.5;
        if (Math.random() < probability) {
          const childConfig = config.optional?.[childName] || {};
          const element = this.createValidationElement(doc, childName, childConfig, schema);
          root.appendChild(element);
        }
      }
    }

    return doc;
  }

  /**
   * Build a root-level child element from config validation metadata.
   * @param {Document} doc - XML document
   * @param {string} elementName - Element name
   * @param {object} config - Element config
   * @param {object} schema - DTD schema
   * @returns {Element} - Created element
   */
  createValidationElement(doc, elementName, config = {}, schema = {}) {
    if (config.content?.template) {
      const expandedTemplate = this.expandComplexTemplate(config.content.template, config.content);
      const parser = new DOMParser();
      const tempDoc = parser.parseFromString(`<root>${expandedTemplate}</root>`, 'text/xml');

      for (let i = 0; i < tempDoc.documentElement.childNodes.length; i++) {
        const candidate = tempDoc.documentElement.childNodes[i];
        if (candidate.nodeType === 1 && candidate.nodeName === elementName) {
          return doc.importNode(candidate, true);
        }
      }
    }

    const fallbackConfig = config.content || {};
    if (Object.keys(fallbackConfig).length > 0) {
      return this.createElement(doc, elementName, fallbackConfig);
    }

    return this.createMinimalElement(doc, elementName, schema);
  }

  /**
   * Create an element with content
   * @param {Document} doc - XML document
   * @param {string} elementName - Element name
   * @param {object} content - Content configuration
   * @returns {Element} - Created element
   */
  createElement(doc, elementName, content) {
    const element = doc.createElement(elementName);

    if (!content) {
      return element;
    }

    // Handle template-based content
    if (content.template) {
      const templateContent = this.expandTemplate(content.template, content);
      const parser = new DOMParser();
      const tempDoc = parser.parseFromString(`<root>${templateContent}</root>`, 'text/xml');

      // Copy children from template
      const children = tempDoc.documentElement.childNodes;
      for (let i = 0; i < children.length; i++) {
        const importedNode = doc.importNode(children[i], true);
        element.appendChild(importedNode);
      }
    }

    // Handle template file references
    if (content.template_file && content.templates) {
      const templatePath = this.selectRandom(content.templates);
      const templateContent = this.loadTemplate(templatePath);

      if (templateContent) {
        const parser = new DOMParser();
        const tempDoc = parser.parseFromString(`<root>${templateContent}</root>`, 'text/xml');

        const children = tempDoc.documentElement.childNodes;
        for (let i = 0; i < children.length; i++) {
          const importedNode = doc.importNode(children[i], true);
          element.appendChild(importedNode);
        }
      }
    }

    // Handle simple values
    if (content.values && content.values.length > 0) {
      const value = this.selectRandom(content.values);
      element.textContent = value;
    }

    return element;
  }

  /**
   * Expand template with placeholder replacement
   * @param {string} template - Template string
   * @param {object} content - Content configuration
   * @returns {string} - Expanded template
   */
  expandTemplate(template, content) {
    let expanded = template;

    // Replace {id} placeholders
    expanded = expanded.replace(/\{id\}/g, () => this.generateId('id'));

    // Replace other placeholders with sample data when provided.
    if (content.sampleData) {
      for (const [key, values] of Object.entries(content.sampleData)) {
        if (Array.isArray(values)) {
          const regex = new RegExp(`\\{${key}\\}`, 'g');
          expanded = expanded.replace(regex, () => this.selectRandom(values));
        }
      }
    }

    // Replace remaining placeholders with realistic domain-aware values.
    expanded = expanded.replace(/\{(\w+)\}/g, (_, key) => {
      return this.getFallbackValueForKey(key);
    });

    return expanded;
  }

  /**
   * Apply XPath-based value injection
   * @param {Document} doc - XML document
   * @param {Array} fieldConfig - Field configuration
   * @returns {Document} - Updated document
   */
  applyFieldValues(doc, fieldConfig) {
    for (const field of fieldConfig) {
      try {
        const nodes = xpath.select(field.xpath, doc);

        if (nodes && nodes.length > 0) {
          for (const node of nodes) {
            if (field.values && field.values.length > 0) {
              const value = this.selectRandom(field.values);

              if (node.nodeType === 1) { // Element node
                node.textContent = value;
              } else if (node.nodeType === 2) { // Attribute node
                node.value = value;
              }
            }
          }
        }
      } catch (error) {
        logger.warn(`XPath evaluation failed for ${field.xpath}: ${error.message}`);
      }
    }

    return doc;
  }

  /**
   * Replace generic placeholder text with realistic content for common XML nodes.
   * @param {Element} node - Current XML element to inspect
   * @returns {void}
   */
  replacePlaceholderText(node) {
    if (!node || node.nodeType !== 1) {
      return;
    }

    const tagName = node.tagName || '';
    const text = node.textContent || '';
    const replacement = this.getRealisticReplacement(tagName, node);

    if (replacement && replacement !== text) {
      node.textContent = replacement;
    }

    const children = Array.from(node.childNodes || []);
    for (const child of children) {
      if (child.nodeType === 1) {
        this.replacePlaceholderText(child);
      }
    }
  }

  /**
   * Get a realistic replacement for a placeholder or generic node text.
   * @param {string} tagName - XML tag name
   * @param {Element} node - XML element node
   * @returns {string|null} - Replacement text or null when no change needed
   */
  getRealisticReplacement(tagName, node) {
    const text = (node.textContent || '').trim();
    const parentTag = node.parentNode?.nodeName || '';
    const lowerTag = tagName.toLowerCase();

    if (!text) {
      return null;
    }

    const isGenericPlaceholder = /^Sample\b/i.test(text) || /^sample\b/i.test(text);

    if (!isGenericPlaceholder) {
      return null;
    }

    // Specific mappings for common placeholders that were previously visible in output.
    if (lowerTag === 'title' && parentTag === 'ref-list') {
      return 'References';
    }

    if (lowerTag === 'title' && parentTag === 'bibliography') {
      return 'References';
    }

    if (lowerTag === 'ce:section-title' || lowerTag === 'section-title') {
      return this.selectRandom([
        'Abstract',
        'Introduction',
        'Materials and Methods',
        'Results and Discussion',
        'Conclusion',
        'Acknowledgments'
      ]);
    }

    if (lowerTag === 'ce:textfn' || lowerTag === 'textfn' || lowerTag === 'ce:textref' || lowerTag === 'textref') {
      return this.selectRandom([
        'Department of Chemistry, University of Example, Example City, Country',
        'Research Institute for Advanced Materials, Example City, Country',
        'Center for Biomaterials and Nanotechnology, Example University, Example City'
      ]);
    }

    if (lowerTag === 'ce:label' || lowerTag === 'label') {
      return this.selectRandom(['1', '2', '3', '4']);
    }

    if (lowerTag === 'title' || lowerTag === 'head' || lowerTag === 'document-title') {
      return this.selectRandom([
        'A Unified Framework for Scientific Data Analysis',
        'Engineering Approaches for Sustainable Innovation',
        'Advances in Biomedical Research'
      ]);
    }

    return this.selectRandom([
      'Example text for this section',
      'Representative content for this field',
      'Contextual information for the generated document'
    ]);
  }

  /**
   * Load and integrate template files
   * @param {string} templatePath - Path to template file
   * @returns {string} - Template content
   */
  loadTemplate(templatePath) {
    try {
      if (fs.existsSync(templatePath)) {
        return fs.readFileSync(templatePath, 'utf8');
      } else {
        logger.warn(`Template file not found: ${templatePath}`);
        return null;
      }
    } catch (error) {
      logger.warn(`Failed to load template ${templatePath}: ${error.message}`);
      return null;
    }
  }

  /**
   * Save XML document to file
   * @param {Document} doc - XML document
   * @param {string} outputPath - Output file path
   * @param {boolean} pretty - Pretty print option
   * @returns {Promise<void>}
   */
  async saveXML(doc, outputPath, pretty = true) {
    try {
      const serializer = new XMLSerializer();
      let xmlString = serializer.serializeToString(doc);

      // Remove empty namespace declarations (e.g., xmlns:xlink="") that can be
      // incorrectly added by xmldom when parsing templates with namespace prefixes
      xmlString = xmlString.replace(/\s*xmlns:[a-zA-Z][\w.-]*=""/g, '');

      // Remove DOCTYPE declarations for browser compatibility
      // Browsers cannot access external DTD files, causing validation errors
      xmlString = xmlString.replace(/<!DOCTYPE[^>]*>/g, '');

      // Pretty print if requested
      if (pretty) {
        xmlString = this.prettyPrintXML(xmlString);
      }

      // Ensure proper formatting: XML declaration on first line, then newline, then root element
      if (xmlString.startsWith('<?xml')) {
        const declEnd = xmlString.indexOf('?>');
        if (declEnd > 0) {
          const decl = xmlString.substring(0, declEnd + 2);
          const rest = xmlString.substring(declEnd + 2).trim();
          xmlString = decl + '\n' + rest;
        }
      }

      fs.writeFileSync(outputPath, xmlString, 'utf8');
    } catch (error) {
      logger.error(`Failed to save XML: ${error.message}`);
      throw error;
    }
  }

  /**
   * Pretty print XML string
   * @param {string} xml - XML string
   * @returns {string} - Formatted XML
   */
  prettyPrintXML(xml) {
    const PADDING = '  ';
    const reg = /(>)(<)(\/*)/g;
    let formatted = '';
    let pad = 0;

    xml = xml.replace(reg, '$1\n$2$3');

    const lines = xml.split('\n');
    for (const line of lines) {
      let indent = 0;
      if (line.match(/.+<\/\w[^>]*>$/)) {
        indent = 0;
      } else if (line.match(/^<\/\w/)) {
        if (pad !== 0) {
          pad -= 1;
        }
      } else if (line.match(/^<\w([^>]*[^\/])?>.*$/)) {
        indent = 1;
      } else {
        indent = 0;
      }

      formatted += PADDING.repeat(pad) + line + '\n';
      pad += indent;
    }

    return formatted.trim();
  }

  /**
   * Generate unique ID
   * @param {string} prefix - ID prefix
   * @returns {string} - Generated ID
   */
  generateId(prefix) {
    if (!this.idCounters[prefix]) {
      this.idCounters[prefix] = 1;
    }
    const id = this.idCounters[prefix]++;

    // Format with leading zeros if prefix suggests it (like '000')
    if (prefix === '000') {
      return String(id).padStart(5, '0');
    }

    return String(id);
  }

  /**
   * Select random item from array
   * @param {Array} array - Array of items
   * @returns {*} - Random item
   */
  selectRandom(array) {
    if (!array || array.length === 0) {
      return null;
    }
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Generate random integer between min and max (inclusive)
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} - Random integer
   */
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Resolve min/max counts using DTD schema rules when available.
   * @param {string} parentElement - Parent element name
   * @param {string} childName - Child element name
   * @param {number} configMin - Config min
   * @param {number} configMax - Config max
   * @returns {{min: number, max: number}}
   */
  resolveCardinality(parentElement, childName, configMin, configMax) {
    if (!this.validationRules || !parentElement) {
      return { min: configMin || 1, max: configMax || 1 };
    }

    return this.validationRules.getEffectiveCardinality(
      parentElement,
      childName,
      configMin ?? 1,
      configMax ?? 1
    );
  }

  /**
   * Apply DTD validation rules: enforce required children and log validation issues.
   * @param {Document} doc - XML document
   * @param {object} schema - DTD schema
   * @param {object} config - YAML configuration
   * @param {string} rootElement - Root element name
   */
  applySchemaRules(doc, schema, config, rootElement) {
    if (!this.validationRules) {
      this.validationRules = new DtdValidationRules(schema);
    }

    const root = doc.documentElement;
    if (!root) {
      return;
    }

    const rootName = rootElement || root.nodeName;

    // Ensure root-level required DTD children exist
    const added = this.validationRules.enforceRequiredChildren(
      doc,
      root,
      rootName,
      (document, childName) => this.createMinimalElement(document, childName, schema)
    );

    if (added > 0) {
      logger.debug(`Added ${added} required stub element(s) under "${rootName}"`);
    }

    // Apply required attributes from DTD to root
    this.applyRequiredAttributes(root, rootName, config);

    const rootIssues = this.validationRules.validateElement(root, rootName);
    const rootErrors = rootIssues.filter((i) => i.severity === 'error');
    if (rootErrors.length > 0) {
      logger.warn(
        `DTD root validation found ${rootErrors.length} issue(s) under "${rootName}"`
      );
      for (const issue of rootErrors.slice(0, 5)) {
        logger.warn(`  - ${issue.message}`);
      }
    }
  }

  /**
   * Create a minimal valid stub element for a required DTD child.
   * @param {Document} doc - XML document
   * @param {string} elementName - Element name
   * @param {object} schema - DTD schema
   * @returns {Element}
   */
  createMinimalElement(doc, elementName, schema) {
    const element = doc.createElement(elementName);
    const def = schema.elements?.[elementName];

    if (def?.type === 'pcdata') {
      element.textContent = this.getFallbackValueForKey(elementName.split(':').pop() || 'text');
    } else if (def?.type === 'empty') {
      return element;
    } else if (this.validationRules) {
      // Recursively add required children for complex elements
      this.validationRules.enforceRequiredChildren(
        doc,
        element,
        elementName,
        (document, childName) => this.createMinimalElement(document, childName, schema)
      );
    }

    this.applyRequiredAttributes(element, elementName, {});

    return element;
  }

  /**
   * Apply DTD-required attributes with config defaults or generated values.
   * @param {Element} element - XML element
   * @param {string} elementName - DTD element name
   * @param {object} config - YAML configuration
   */
  applyRequiredAttributes(element, elementName, config) {
    if (!this.validationRules) {
      return;
    }

    const rule = this.validationRules.getRulesForElement(elementName);
    if (!rule) {
      return;
    }

    const configAttrs = config.attributes?.[elementName] || {};

    for (const attrName of rule.requiredAttributes) {
      if (element.hasAttribute(attrName)) {
        continue;
      }

      const value = configAttrs[attrName] ?? this.generateAttributeValue(attrName);
      element.setAttribute(attrName, value);
    }
  }

  /**
   * Generate a placeholder value for a required attribute.
   * @param {string} attrName - Attribute name
   * @returns {string}
   */
  generateAttributeValue(attrName) {
    const lower = attrName.toLowerCase();

    if (lower === 'id') {
      return `gen-${this.generateId('attr')}`;
    }

    if (lower.includes('type')) {
      return 'default';
    }

    if (lower.includes('role')) {
      return 'main';
    }

    return 'generated';
  }
}

export default XMLGenerator;
