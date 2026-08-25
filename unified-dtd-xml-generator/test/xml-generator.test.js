import { describe, test, expect } from '@jest/globals';
import { XMLGenerator } from '../src/xml-generator.js';
import { DOMParser } from 'xmldom';

describe('XMLGenerator placeholder handling', () => {
  test('replaces unresolved placeholders with realistic content instead of literal sample text', () => {
    const generator = new XMLGenerator();
    const parser = new DOMParser();

    const template = `
      <article>
        <ce:textfn>{textfn}</ce:textfn>
        <ce:section-title>{sectionTitle}</ce:section-title>
        <ref-list><title>{title}</title></ref-list>
      </article>
    `;

    const expanded = generator.expandComplexTemplate(template, {});
    const doc = parser.parseFromString(expanded, 'text/xml');

    const textfn = doc.getElementsByTagName('ce:textfn')[0];
    const sectionTitle = doc.getElementsByTagName('ce:section-title')[0];
    const refListTitle = doc.getElementsByTagName('title')[0];

    expect(expanded).not.toMatch(/Sample\s+\w+/i);
    expect(textfn?.textContent).toBeTruthy();
    expect(sectionTitle?.textContent).toBeTruthy();
    expect(refListTitle?.textContent).toBeTruthy();
  });

  test('enforces required root children from config validation metadata', () => {
    const generator = new XMLGenerator();

    const schema = {
      metadata: { dtdName: 'sample' },
      rootElements: ['article'],
      elements: {
        article: {
          contentModel: '(title,abstract?)',
          cardinality: {
            title: { min: 1, max: 1 },
            abstract: { min: 0, max: 1 }
          }
        },
        title: { type: 'pcdata' },
        abstract: { type: 'pcdata' }
      },
      attributes: {}
    };

    const config = {
      root: { element: 'article' },
      namespaces: {},
      validation: {
        article: {
          requiredChildren: ['title'],
          optionalChildren: []
        }
      },
      mandatory: {},
      optional: {},
      fields: [],
      attributes: {}
    };

    const doc = generator.createStructure(schema, config);
    generator.enforceValidationRules(doc, schema, config);

    const titles = doc.documentElement.getElementsByTagName('title');
    expect(titles.length).toBe(1);
    expect(titles[0].textContent).toBeTruthy();
  });
});
