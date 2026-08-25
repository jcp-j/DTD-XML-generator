import fs from 'fs';
import path from 'path';
import { logger } from './utils/logger.js';

/**
 * DTDParser - Parses DTD files into structured JSON schema
 * Supports entity resolution and extraction of elements and attributes
 */
export class DTDParser {
  constructor() {
    this.supportingFiles = [];
    this.resolvedEntities = new Set(); // Track resolved entities to prevent circular references
  }

  /**
   * Parse a DTD file and generate JSON schema
   * @param {string} dtdPath - Path to the DTD file
   * @param {object} options - Parsing options
   * @returns {Promise<object>} - Parsed schema object
   */
  async parse(dtdPath, options = {}) {
    try {
      logger.info(`Parsing DTD file: ${dtdPath}`);
      
      // Reset state for new parse
      this.supportingFiles = [];
      this.resolvedEntities = new Set();
      
      // Read DTD file
      if (!fs.existsSync(dtdPath)) {
        throw new Error(`DTD file not found: ${dtdPath}`);
      }

      const dtdContent = fs.readFileSync(dtdPath, 'utf8');
      const basePath = path.dirname(dtdPath);
      const dtdName = path.basename(dtdPath, '.dtd');

      // Resolve entity references
      const resolvedContent = await this.resolveEntities(dtdContent, basePath);

      // Extract elements and attributes
      const elements = this.extractElements(resolvedContent);
      const attributes = this.extractAttributes(resolvedContent);
      const namespaces = this.extractNamespaces(resolvedContent);
      const rootElements = this.identifyRootElements(elements);

      // Build schema object
      const schema = {
        metadata: {
          dtdName,
          dtdPath,
          parsedDate: new Date().toISOString(),
          supportingFiles: this.supportingFiles
        },
        namespaces,
        elements,
        attributes,
        rootElements
      };

      logger.info(`Successfully parsed DTD: ${dtdName}`);
      logger.info(`Found ${Object.keys(elements).length} elements, ${Object.keys(attributes).length} attribute lists`);

      return schema;
    } catch (error) {
      logger.error(`Failed to parse DTD: ${error.message}`);
      throw error;
    }
  }

  /**
   * Resolve entity references in DTD
   * @param {string} dtdContent - DTD file content
   * @param {string} basePath - Base directory for entity files
   * @param {number} depth - Recursion depth (to prevent infinite loops)
   * @returns {Promise<string>} - Resolved DTD content
   */
  async resolveEntities(dtdContent, basePath, depth = 0) {
    // Prevent infinite recursion while still allowing deeply nested DTD modules
    if (depth > 100) {
      logger.warn('Maximum entity resolution depth reached');
      return dtdContent;
    }

    let resolvedContent = dtdContent;
    const entityPattern = /<!ENTITY\s+%\s+([\w.-]+)\s+(?:SYSTEM|PUBLIC\s+"[^"]*")\s+"([^"]+)"\s*>/g;
    
    let match;
    const entities = new Map();

    // First pass: collect all entity declarations
    while ((match = entityPattern.exec(dtdContent)) !== null) {
      const entityName = match[1];
      const entityFile = match[2];
      entities.set(entityName, entityFile);
    }

    // Second pass: resolve entity references
    for (const [entityName, entityFile] of entities) {
      // Skip if already resolved (circular reference protection)
      const entityKey = `${entityName}:${entityFile}`;
      if (this.resolvedEntities.has(entityKey)) {
        logger.debug(`Skipping already resolved entity: ${entityName}`);
        continue;
      }

      const entityPath = this.findEntityFile(entityFile, basePath);
      
      if (entityPath && fs.existsSync(entityPath)) {
        logger.debug(`Resolving entity: ${entityName} from ${entityFile}`);
        this.resolvedEntities.add(entityKey);
        
        const entityContent = fs.readFileSync(entityPath, 'utf8');
        
        // Track supporting file (relative path)
        const relativePath = path.relative(basePath, entityPath);
        if (!this.supportingFiles.includes(relativePath)) {
          this.supportingFiles.push(relativePath);
        }

        // Replace entity references with content
        const entityRefPattern = new RegExp(`%${entityName};`, 'g');
        resolvedContent = resolvedContent.replace(entityRefPattern, entityContent);

        // Recursively resolve entities in the included content
        resolvedContent = await this.resolveEntities(resolvedContent, path.dirname(entityPath), depth + 1);
      } else {
        logger.warn(`Entity file not found: ${entityFile}`);
      }
    }

    return resolvedContent;
  }

  /**
   * Find entity file in common locations
   * @param {string} entityFile - Entity file name
   * @param {string} basePath - Base directory
   * @returns {string|null} - Full path to entity file or null
   */
  findEntityFile(entityFile, basePath) {
    // Try direct path first
    const directPath = path.join(basePath, entityFile);
    if (fs.existsSync(directPath)) {
      return directPath;
    }

    // Try common subdirectories (for Elsevier: cep170, for ACS: acs-ent, etc.)
    const commonDirs = ['cep170', 'acs-ent', 'common', '../cep170', '../acs-ent'];
    
    for (const dir of commonDirs) {
      const testPath = path.join(basePath, dir, entityFile);
      if (fs.existsSync(testPath)) {
        return testPath;
      }
    }

    // Try parent directory
    const parentPath = path.join(basePath, '..', entityFile);
    if (fs.existsSync(parentPath)) {
      return parentPath;
    }

    return null;
  }

  /**
   * Extract elements from DTD content
   * @param {string} dtdContent - DTD content
   * @returns {object} - Element definitions
   */
  extractElements(dtdContent) {
    const elements = {};
    const elementPattern = /<!ELEMENT\s+([\w:-]+)\s+([^>]+)>/gs;
    
    let match;
    while ((match = elementPattern.exec(dtdContent)) !== null) {
      const elementName = match[1];
      const contentModel = match[2].trim();

      elements[elementName] = this.parseContentModel(contentModel);
    }

    return elements;
  }

  /**
   * Parse content model into structured format
   * @param {string} model - Content model string
   * @returns {object} - Structured content model
   */
  parseContentModel(model) {
    const normalizedModel = model.trim();

    // Handle special cases
    if (normalizedModel === 'EMPTY') {
      return { type: 'empty' };
    }

    if (normalizedModel === 'ANY') {
      return { type: 'any' };
    }

    if (normalizedModel.includes('#PCDATA')) {
      return {
        type: 'pcdata',
        mixed: normalizedModel.includes('|')
      };
    }

    // Parse complex content models
    const tokens = this.tokenizeContentModel(normalizedModel);
    const ast = this.parseTokens(tokens);
    const validation = this.buildValidationInfo(ast);

    return {
      contentModel: normalizedModel,
      children: this.extractChildElements(ast),
      cardinality: this.extractCardinality(ast),
      validation
    };
  }

  /**
   * Tokenize content model
   * @param {string} model - Content model string
   * @returns {Array} - Array of tokens
   */
  tokenizeContentModel(model) {
    const normalizedModel = model.replace(/\s+/g, '');
    const tokens = [];
    let buffer = '';

    for (const char of normalizedModel) {
      if ('(),|?*+'.includes(char)) {
        if (buffer.trim()) {
          tokens.push(buffer.trim());
        }
        tokens.push(char);
        buffer = '';
      } else {
        buffer += char;
      }
    }

    if (buffer.trim()) {
      tokens.push(buffer.trim());
    }

    return tokens;
  }

  /**
   * Parse tokens into AST
   * @param {Array} tokens - Token array
   * @returns {object} - AST root node
   */
  parseTokens(tokens) {
    let index = 0;

    const parseTerm = () => {
      if (index >= tokens.length) {
        return null;
      }

      const token = tokens[index];

      if (token === '(') {
        index++;
        const node = parseChoice();
        if (tokens[index] === ')') {
          index++;
        }
        return node;
      }

      if (token === ')' || token === ',' || token === '|') {
        return null;
      }

      index++;
      const elementNode = { type: 'element', name: token };

      if (tokens[index] && '?*+'.includes(tokens[index])) {
        const quantifier = tokens[index++];
        return {
          type: 'quantifier',
          quantifier,
          value: elementNode
        };
      }

      return elementNode;
    };

    const parseSequence = () => {
      const children = [];

      while (index < tokens.length) {
        const token = tokens[index];

        if (token === ')' || token === '|') {
          break;
        }

        if (token === ',') {
          index++;
          continue;
        }

        const term = parseTerm();
        if (term) {
          children.push(term);
        } else {
          break;
        }
      }

      if (children.length === 1) {
        return children[0];
      }

      return {
        type: 'sequence',
        children
      };
    };

    const parseChoice = () => {
      let left = parseSequence();

      while (tokens[index] === '|') {
        index++;
        const right = parseSequence();
        left = {
          type: 'choice',
          children: [left, right]
        };
      }

      return left;
    };

    const root = parseChoice();
    return root || { type: 'sequence', children: [] };
  }

  /**
   * Build validation metadata from AST
   * @param {object|Array} ast - AST root or array
   * @returns {object} - Validation classification
   */
  buildValidationInfo(ast) {
    const root = Array.isArray(ast)
      ? { type: 'sequence', children: ast }
      : ast;

    const requiredChildren = new Set();
    const optionalChildren = new Set();
    const conditionalChildren = new Set();
    const repeatedChildren = new Set();

    const visit = (node, required = true) => {
      if (!node) {
        return;
      }

      if (node.type === 'element') {
        if (required) {
          requiredChildren.add(node.name);
        } else {
          optionalChildren.add(node.name);
        }
        return;
      }

      if (node.type === 'quantifier') {
        const inner = node.value;
        const isOptional = node.quantifier === '?' || node.quantifier === '*';
        const isRepeated = node.quantifier === '+' || node.quantifier === '*';

        if (inner.type === 'element') {
          if (isOptional) {
            optionalChildren.add(inner.name);
          } else {
            requiredChildren.add(inner.name);
          }

          if (isRepeated) {
            repeatedChildren.add(inner.name);
          }
        } else {
          visit(inner, required && !isOptional);
        }

        return;
      }

      if (node.type === 'sequence') {
        for (const child of node.children || []) {
          visit(child, required);
        }
        return;
      }

      if (node.type === 'choice') {
        for (const child of node.children || []) {
          if (child.type === 'element' || child.type === 'quantifier') {
            visit(child, false);
            if (child.type === 'element') {
              conditionalChildren.add(child.name);
            } else if (child.type === 'quantifier' && child.value.type === 'element') {
              conditionalChildren.add(child.value.name);
            }
          } else {
            visit(child, required);
          }
        }
      }
    };

    visit(root, true);

    return {
      requiredChildren: Array.from(requiredChildren).sort(),
      optionalChildren: Array.from(optionalChildren).sort(),
      conditionalChildren: Array.from(conditionalChildren).sort(),
      repeatedChildren: Array.from(repeatedChildren).sort()
    };
  }

  /**
   * Extract child elements from AST
   * @param {object|Array} ast - AST root or array
   * @returns {Array} - Child element names
   */
  extractChildElements(ast) {
    const nodes = Array.isArray(ast) ? ast : [ast];
    const children = [];

    const collect = (node) => {
      if (!node) {
        return;
      }

      if (node.type === 'element') {
        children.push(node.name);
      } else if (node.type === 'quantifier' && node.value && node.value.type === 'element') {
        children.push(node.value.name);
      } else if (node.type === 'sequence' || node.type === 'choice') {
        for (const child of node.children || []) {
          collect(child);
        }
      }
    };

    for (const node of nodes) {
      collect(node);
    }

    return children;
  }

  /**
   * Extract cardinality information from AST
   * @param {object|Array} ast - AST root or array
   * @returns {object} - Cardinality mappings
   */
  extractCardinality(ast) {
    const cardinality = {};

    const collect = (node) => {
      if (!node) {
        return;
      }

      if (node.type === 'quantifier' && node.value && node.value.type === 'element') {
        const elementName = node.value.name;
        const quantifier = node.quantifier;

        cardinality[elementName] = {
          min: quantifier === '?' || quantifier === '*' ? 0 : 1,
          max: quantifier === '+' || quantifier === '*' ? Infinity : 1
        };
      } else if (node.type === 'element') {
        cardinality[node.name] = { min: 1, max: 1 };
      } else if (node.type === 'sequence' || node.type === 'choice') {
        for (const child of node.children || []) {
          collect(child);
        }
      }
    };

    if (Array.isArray(ast)) {
      for (const node of ast) {
        collect(node);
      }
    } else {
      collect(ast);
    }

    return cardinality;
  }

  /**
   * Extract attributes from DTD content
   * @param {string} dtdContent - DTD content
   * @returns {object} - Attribute definitions
   */
  extractAttributes(dtdContent) {
    const attributes = {};
    const attlistPattern = /<!ATTLIST\s+([\w:-]+)\s+([^>]+)>/gs;
    
    let match;
    while ((match = attlistPattern.exec(dtdContent)) !== null) {
      const elementName = match[1];
      const attlistContent = match[2].trim();

      attributes[elementName] = this.parseAttributeList(attlistContent);
    }

    return attributes;
  }

  /**
   * Parse attribute list
   * @param {string} content - Attribute list content
   * @returns {Array} - Attribute definitions
   */
  parseAttributeList(content) {
    const attrs = [];
    const lines = content.split(/\s+/);

    for (let i = 0; i < lines.length; i += 3) {
      if (i + 2 < lines.length) {
        const name = lines[i];
        const type = lines[i + 1];
        const defaultValue = lines[i + 2];

        attrs.push({
          name,
          type,
          default: defaultValue,
          required: defaultValue === '#REQUIRED'
        });
      }
    }

    return attrs;
  }

  /**
   * Extract namespaces from DTD content
   * @param {string} dtdContent - DTD content
   * @returns {object} - Namespace definitions
   */
  extractNamespaces(dtdContent) {
    const namespaces = {};
    const nsPattern = /<!ENTITY\s+%\s+([\w.]+)\.xmlns\s+["']([^"']+)["']\s*>/g;
    
    let match;
    while ((match = nsPattern.exec(dtdContent)) !== null) {
      const prefix = match[1].toLowerCase();
      const uri = match[2];
      namespaces[prefix] = uri;
    }

    // Also look for xmlns attributes in ATTLIST declarations
    const xmlnsAttrPattern = /xmlns:([\w]+)\s+CDATA\s+#FIXED\s+["']([^"']+)["']/g;
    while ((match = xmlnsAttrPattern.exec(dtdContent)) !== null) {
      const prefix = match[1];
      const uri = match[2];
      namespaces[prefix] = uri;
    }

    return namespaces;
  }

  /**
   * Identify root elements (elements not referenced as children)
   * @param {object} elements - Element definitions
   * @returns {Array} - Root element names
   */
  identifyRootElements(elements) {
    const allElements = new Set(Object.keys(elements));
    const childElements = new Set();

    // Collect all child elements
    for (const [name, def] of Object.entries(elements)) {
      if (def.children) {
        def.children.forEach(child => childElements.add(child));
      }
    }

    // Root elements are those not referenced as children
    const rootElements = [...allElements].filter(el => !childElements.has(el));

    // If no clear root, use first few elements as potential roots
    return rootElements.length > 0 ? rootElements.slice(0, 5) : Object.keys(elements).slice(0, 1);
  }

  /**
   * Save schema to file
   * @param {object} schema - Schema object
   * @param {string} outputPath - Output file path
   * @returns {Promise<void>}
   */
  async saveSchema(schema, outputPath) {
    try {
      const dir = path.dirname(outputPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const json = JSON.stringify(schema, null, 2);
      fs.writeFileSync(outputPath, json, 'utf8');

      logger.info(`Schema saved to: ${outputPath}`);
    } catch (error) {
      logger.error(`Failed to save schema: ${error.message}`);
      throw error;
    }
  }
}

export default DTDParser;
