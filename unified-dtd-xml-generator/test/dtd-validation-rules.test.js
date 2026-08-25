import { describe, test, expect, beforeAll } from '@jest/globals';
import { DtdValidationRules } from '../src/dtd-validation-rules.js';
import { DTDParser } from '../src/dtd-parser.js';
import { XMLGenerator } from '../src/xml-generator.js';
import { DOMParser } from 'xmldom';
import fs from 'fs';

describe('DtdValidationRules', () => {
  let schema;
  let rules;

  beforeAll(async () => {
    const testDtd = `
<!ELEMENT article (title, author+, body?)>
<!ELEMENT title (#PCDATA)>
<!ELEMENT author (#PCDATA)>
<!ELEMENT body (para+)>
<!ELEMENT para (#PCDATA)>
<!ATTLIST article id ID #REQUIRED>
<!ATTLIST author role CDATA #IMPLIED>
    `;

    fs.mkdirSync('test-data', { recursive: true });
    fs.writeFileSync('test-data/validation-rules.dtd', testDtd);

    const parser = new DTDParser();
    schema = await parser.parse('test-data/validation-rules.dtd');
    rules = new DtdValidationRules(schema);
  });

  test('classifies required and optional children from cardinality', () => {
    const articleRules = rules.getRulesForElement('article');

    expect(articleRules.required.map((r) => r.name)).toEqual(['title', 'author']);
    expect(articleRules.optional.map((r) => r.name)).toEqual(['body']);
    expect(articleRules.requiredAttributes).toEqual(['id']);
  });

  test('validates a document missing required children', () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString('<article id="a1"></article>', 'text/xml');

    const result = rules.validateDocument(doc, 'article');

    expect(result.isValid).toBe(false);
    expect(result.issues.some((i) => i.child === 'title')).toBe(true);
    expect(result.issues.some((i) => i.child === 'author')).toBe(true);
  });

  test('validates a document that satisfies required children', () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(
      '<article id="a1"><title>Test</title><author>Alice</author></article>',
      'text/xml'
    );

    const result = rules.validateDocument(doc, 'article');

    expect(result.isValid).toBe(true);
  });

  test('enforces required children by adding stubs', () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString('<article id="a1"></article>', 'text/xml');
    const root = doc.documentElement;

    const added = rules.enforceRequiredChildren(doc, root, 'article', (document, childName) => {
      const el = document.createElement(childName);
      el.textContent = 'stub';
      return el;
    });

    expect(added).toBe(2);
    expect(rules.countDirectChildren(root, 'title')).toBe(1);
    expect(rules.countDirectChildren(root, 'author')).toBe(1);
  });
});

describe('XMLGenerator schema rules integration', () => {
  test('applies DTD required children after generation', async () => {
    const schema = {
      metadata: { dtdName: 'mini' },
      rootElements: ['article'],
      elements: {
        article: {
          contentModel: '(title, author+)',
          cardinality: {
            title: { min: 1, max: 1 },
            author: { min: 1, max: null }
          }
        },
        title: { type: 'pcdata' },
        author: { type: 'pcdata' }
      },
      attributes: {
        article: [{ name: 'id', type: 'ID', default: '#REQUIRED', required: true }]
      }
    };

    const config = {
      root: { element: 'article', attributes: { id: 'test-1' } },
      mandatory: {},
      optional: {}
    };

    const generator = new XMLGenerator();
    const files = await generator.generate(schema, config, {
      count: 1,
      output: 'test-data/xml-output',
      pretty: false
    });

    const xml = fs.readFileSync(files[0], 'utf8');
    expect(xml).toContain('<title>');
    expect(xml).toContain('<author>');

    fs.rmSync(files[0], { force: true });
    fs.rmSync('test-data/xml-output', { recursive: true, force: true });
    fs.rmSync('test-data/validation-rules.dtd', { force: true });
    if (fs.existsSync('test-data') && fs.readdirSync('test-data').length === 0) {
      fs.rmdirSync('test-data');
    }
  });
});
