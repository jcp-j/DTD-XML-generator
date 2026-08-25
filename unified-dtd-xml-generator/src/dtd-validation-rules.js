import fs from 'fs';
import path from 'path';
import { logger } from './utils/logger.js';

/**
 * DtdValidationRules - Extracts and applies required/optional element rules from a DTD schema.
 */
export class DtdValidationRules {
  constructor(schema) {
    this.schema = schema;
    this.rules = this.buildRules(schema);
  }

  /**
   * Normalize cardinality max from schema (JSON stores Infinity as null).
   * @param {number|null} max - Schema max value
   * @returns {number}
   */
  normalizeMax(max) {
    if (max === Infinity || max === null || max === undefined) {
      return Number.MAX_SAFE_INTEGER;
    }
    return max;
  }

  /**
   * Build validation rules map from parsed DTD schema.
   * @param {object} schema - Parsed DTD schema
   * @returns {object} Element rules keyed by element name
   */
  buildRules(schema) {
    const rules = {};

    for (const [elementName, def] of Object.entries(schema.elements || {})) {
      const required = [];
      const optional = [];

      if (def.cardinality) {
        for (const [childName, card] of Object.entries(def.cardinality)) {
          if (!this.isElementName(childName)) {
            continue;
          }

          const entry = {
            name: childName,
            min: card.min ?? 0,
            max: this.normalizeMax(card.max)
          };

          if (entry.min >= 1) {
            required.push(entry);
          } else {
            optional.push(entry);
          }
        }
      }

      const attrs = schema.attributes?.[elementName] || [];
      rules[elementName] = {
        contentModel: def.contentModel || def.type || null,
        required,
        optional,
        requiredAttributes: attrs.filter((a) => a.required).map((a) => a.name),
        optionalAttributes: attrs.filter((a) => !a.required).map((a) => a.name)
      };
    }

    return rules;
  }

  /**
   * @param {string} name - Candidate child name from content model
   * @returns {boolean}
   */
  isElementName(name) {
    return name && !name.startsWith('%') && !name.startsWith('#');
  }

  /**
   * @param {string} elementName - Parent element name
   * @returns {object|null}
   */
  getRulesForElement(elementName) {
    return this.rules[elementName] || null;
  }

  /**
   * List all elements with their required and optional children.
   * @returns {Array<object>}
   */
  listAllRules() {
    return Object.entries(this.rules)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([elementName, rule]) => ({
        element: elementName,
        contentModel: rule.contentModel,
        required: rule.required.map((r) => r.name),
        optional: rule.optional.map((r) => r.name),
        requiredAttributes: rule.requiredAttributes,
        optionalAttributes: rule.optionalAttributes
      }));
  }

  /**
   * Summarize required vs optional element counts across the DTD.
   * @returns {object}
   */
  summarize() {
    let elementsWithRequired = 0;
    let elementsWithOptional = 0;
    let totalRequiredChildren = 0;
    let totalOptionalChildren = 0;

    for (const rule of Object.values(this.rules)) {
      if (rule.required.length > 0) {
        elementsWithRequired++;
        totalRequiredChildren += rule.required.length;
      }
      if (rule.optional.length > 0) {
        elementsWithOptional++;
        totalOptionalChildren += rule.optional.length;
      }
    }

    return {
      totalElements: Object.keys(this.rules).length,
      elementsWithRequired,
      elementsWithOptional,
      totalRequiredChildren,
      totalOptionalChildren
    };
  }

  /**
   * Resolve effective min/max for a child, merging config with DTD rules.
   * @param {string} parentElement - Parent element name
   * @param {string} childName - Child element name
   * @param {number} configMin - Config min value
   * @param {number} configMax - Config max value
   * @returns {{min: number, max: number}}
   */
  getEffectiveCardinality(parentElement, childName, configMin = 1, configMax = 1) {
    const parentRules = this.rules[parentElement];
    if (!parentRules) {
      return { min: configMin, max: configMax };
    }

    const schemaCard =
      parentRules.required.find((r) => r.name === childName) ||
      parentRules.optional.find((r) => r.name === childName);

    if (!schemaCard) {
      return { min: configMin, max: configMax };
    }

    const schemaMax = this.normalizeMax(schemaCard.max);
    const configMaxResolved = configMax ?? schemaMax;

    return {
      min: Math.max(configMin ?? 0, schemaCard.min),
      max: Math.min(configMaxResolved, schemaMax)
    };
  }

  /**
   * Count direct child elements by name.
   * @param {Element} parent - Parent XML element
   * @param {string} childName - Child element name
   * @returns {number}
   */
  countDirectChildren(parent, childName) {
    let count = 0;
    for (let i = 0; i < parent.childNodes.length; i++) {
      const child = parent.childNodes[i];
      if (child.nodeType === 1 && child.nodeName === childName) {
        count++;
      }
    }
    return count;
  }

  /**
   * Validate a single element against DTD child and attribute rules.
   * @param {Element} element - XML element
   * @param {string} elementName - DTD element name (defaults to element.nodeName)
   * @returns {Array<object>} Validation issues
   */
  validateElement(element, elementName = element?.nodeName) {
    const issues = [];
    const rule = this.rules[elementName];

    if (!rule || !element) {
      return issues;
    }

    for (const req of rule.required) {
      const count = this.countDirectChildren(element, req.name);
      const max = this.normalizeMax(req.max);

      if (count < req.min) {
        issues.push({
          type: 'missing-required-child',
          severity: 'error',
          element: elementName,
          child: req.name,
          expectedMin: req.min,
          actual: count,
          message: `Element "${elementName}" requires at least ${req.min} "${req.name}" child(ren), found ${count}`
        });
      }

      if (count > max) {
        issues.push({
          type: 'too-many-children',
          severity: 'error',
          element: elementName,
          child: req.name,
          expectedMax: max,
          actual: count,
          message: `Element "${elementName}" allows at most ${max} "${req.name}" child(ren), found ${count}`
        });
      }
    }

    for (const opt of rule.optional) {
      const count = this.countDirectChildren(element, opt.name);
      const max = this.normalizeMax(opt.max);

      if (count > max) {
        issues.push({
          type: 'too-many-children',
          severity: 'error',
          element: elementName,
          child: opt.name,
          expectedMax: max,
          actual: count,
          message: `Element "${elementName}" allows at most ${max} "${opt.name}" child(ren), found ${count}`
        });
      }
    }

    if (element.attributes) {
      for (const attrName of rule.requiredAttributes) {
        if (!element.hasAttribute(attrName)) {
          issues.push({
            type: 'missing-required-attribute',
            severity: 'error',
            element: elementName,
            attribute: attrName,
            message: `Element "${elementName}" is missing required attribute "${attrName}"`
          });
        }
      }
    }

    return issues;
  }

  /**
   * Recursively validate an XML document against DTD rules.
   * @param {Document} doc - XML document
   * @param {string} rootElementName - Root element name from schema/config
   * @param {object} options - Validation options
   * @returns {object} Validation result
   */
  validateDocument(doc, rootElementName, options = {}) {
    const issues = [];
    const rootOnly = options.rootOnly === true;

    const traverse = (element) => {
      if (!element || element.nodeType !== 1) {
        return;
      }

      issues.push(...this.validateElement(element, element.nodeName));

      if (rootOnly) {
        return;
      }

      for (let i = 0; i < element.childNodes.length; i++) {
        traverse(element.childNodes[i]);
      }
    };

    const root = doc.documentElement;
    if (!root) {
      return {
        isValid: false,
        issues: [{ type: 'missing-root', severity: 'error', message: 'Document has no root element' }]
      };
    }

    if (rootElementName && root.nodeName !== rootElementName) {
      issues.push({
        type: 'unexpected-root',
        severity: 'error',
        element: root.nodeName,
        expected: rootElementName,
        message: `Expected root element "${rootElementName}", found "${root.nodeName}"`
      });
    }

    traverse(root);

    return {
      isValid: issues.filter((i) => i.severity === 'error').length === 0,
      issues
    };
  }

  /**
   * Ensure required DTD children exist on an element (creates minimal stubs when missing).
   * @param {Document} doc - XML document
   * @param {Element} parent - Parent element
   * @param {string} parentName - DTD parent element name
   * @param {Function} createStub - Factory for stub elements: (doc, childName) => Element
   * @returns {number} Number of stubs added
   */
  enforceRequiredChildren(doc, parent, parentName, createStub) {
    const rule = this.rules[parentName];
    if (!rule) {
      return 0;
    }

    let added = 0;

    for (const req of rule.required) {
      const count = this.countDirectChildren(parent, req.name);
      const needed = req.min - count;

      for (let i = 0; i < needed; i++) {
        parent.appendChild(createStub(doc, req.name));
        added++;
      }
    }

    return added;
  }

  /**
   * Generate markdown report listing required and optional elements.
   * @param {object} options - Report options
   * @returns {string}
   */
  formatReport(options = {}) {
    const documentRoots = [
      'article',
      'simple-article',
      'book-review',
      'issue',
      'toc',
      'acs-article'
    ].filter((name) => this.rules[name]);

    const rootElements =
      options.rootElements ||
      (documentRoots.length > 0 ? documentRoots : this.schema.rootElements || []);
    const summary = this.summarize();
    const dtdName = this.schema.metadata?.dtdName || 'unknown';

    let report = `# DTD Validation Rules: ${dtdName}\n\n`;
    report += `**Generated:** ${new Date().toISOString()}\n\n`;

    report += `## Summary\n\n`;
    report += `- Total Elements: ${summary.totalElements}\n`;
    report += `- Elements with Required Children: ${summary.elementsWithRequired}\n`;
    report += `- Elements with Optional Children: ${summary.elementsWithOptional}\n`;
    report += `- Total Required Child Rules: ${summary.totalRequiredChildren}\n`;
    report += `- Total Optional Child Rules: ${summary.totalOptionalChildren}\n\n`;

    if (rootElements.length > 0) {
      report += `## Root Elements\n\n`;
      for (const rootName of rootElements) {
        const rule = this.rules[rootName];
        if (!rule) {
          continue;
        }

        report += `### ${rootName}\n\n`;
        report += `- Content Model: \`${rule.contentModel || 'N/A'}\`\n\n`;

        if (rule.required.length > 0) {
          report += `**Required children:**\n\n`;
          for (const req of rule.required) {
            const maxLabel = req.max >= Number.MAX_SAFE_INTEGER ? 'unbounded' : req.max;
            report += `- \`${req.name}\` (min: ${req.min}, max: ${maxLabel})\n`;
          }
          report += `\n`;
        }

        if (rule.optional.length > 0) {
          report += `**Optional children:**\n\n`;
          for (const opt of rule.optional) {
            const maxLabel = opt.max >= Number.MAX_SAFE_INTEGER ? 'unbounded' : opt.max;
            report += `- \`${opt.name}\` (min: ${opt.min}, max: ${maxLabel})\n`;
          }
          report += `\n`;
        }

        if (rule.requiredAttributes.length > 0) {
          report += `**Required attributes:** ${rule.requiredAttributes.map((a) => `\`${a}\``).join(', ')}\n\n`;
        }
      }
    }

    report += `## All Element Rules\n\n`;

    for (const entry of this.listAllRules()) {
      if (entry.required.length === 0 && entry.optional.length === 0 && entry.requiredAttributes.length === 0) {
        continue;
      }

      report += `### ${entry.element}\n\n`;

      if (entry.contentModel) {
        report += `- Content Model: \`${entry.contentModel}\`\n`;
      }

      if (entry.required.length > 0) {
        report += `- Required: ${entry.required.map((n) => `\`${n}\``).join(', ')}\n`;
      }

      if (entry.optional.length > 0) {
        report += `- Optional: ${entry.optional.map((n) => `\`${n}\``).join(', ')}\n`;
      }

      if (entry.requiredAttributes.length > 0) {
        report += `- Required Attributes: ${entry.requiredAttributes.map((a) => `\`${a}\``).join(', ')}\n`;
      }

      report += `\n`;
    }

    return report;
  }

  /**
   * Generate JSON output for validation rules.
   * @returns {string}
   */
  formatJSON() {
    const payload = {
      metadata: {
        dtdName: this.schema.metadata?.dtdName || 'unknown',
        generatedAt: new Date().toISOString()
      },
      summary: this.summarize(),
      rules: Object.entries(this.rules)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([element, rule]) => ({
          element,
          contentModel: rule.contentModel,
          required: rule.required,
          optional: rule.optional,
          requiredAttributes: rule.requiredAttributes,
          optionalAttributes: rule.optionalAttributes
        }))
    };

    return JSON.stringify(payload, null, 2);
  }

  /**
   * Generate CSV output for validation rules.
   * @returns {string}
   */
  formatCSV() {
    const rows = [
      [
        'element',
        'contentModel',
        'requiredChildren',
        'optionalChildren',
        'requiredChildRules',
        'optionalChildRules',
        'requiredAttributes',
        'optionalAttributes'
      ]
    ];

    const escapeCell = (value) => {
      const str = String(value ?? '');
      const escaped = str.replace(/"/g, '""');
      return `"${escaped}"`;
    };

    const requiredRuleLabel = (entry) => {
      const max = entry.max >= Number.MAX_SAFE_INTEGER ? 'unbounded' : entry.max;
      return `${entry.name}(min=${entry.min},max=${max})`;
    };

    const optionalRuleLabel = (entry) => {
      const max = entry.max >= Number.MAX_SAFE_INTEGER ? 'unbounded' : entry.max;
      return `${entry.name}(min=${entry.min},max=${max})`;
    };

    const sortedRules = Object.entries(this.rules).sort(([a], [b]) => a.localeCompare(b));

    for (const [element, rule] of sortedRules) {
      rows.push([
        element,
        rule.contentModel || '',
        rule.required.map((r) => r.name).join('|'),
        rule.optional.map((r) => r.name).join('|'),
        rule.required.map(requiredRuleLabel).join('|'),
        rule.optional.map(optionalRuleLabel).join('|'),
        rule.requiredAttributes.join('|'),
        rule.optionalAttributes.join('|')
      ]);
    }

    return rows.map((row) => row.map(escapeCell).join(',')).join('\n') + '\n';
  }

  /**
   * Save validation rules report to file.
   * @param {string} outputPath - Output file path
   * @param {object} options - Report options
   * @param {string} format - Output format: md, json, csv
   */
  saveReport(outputPath, options = {}, format = 'md') {
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const normalizedFormat = String(format || 'md').toLowerCase();
    let content;

    if (normalizedFormat === 'json') {
      content = this.formatJSON();
    } else if (normalizedFormat === 'csv') {
      content = this.formatCSV();
    } else {
      content = this.formatReport(options);
    }

    fs.writeFileSync(outputPath, content, 'utf8');
    logger.info(`Validation rules report saved to: ${outputPath}`);
  }
}

export default DtdValidationRules;
