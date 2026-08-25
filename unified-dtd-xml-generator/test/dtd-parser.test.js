import { describe, test, expect, beforeAll } from '@jest/globals';
import { DTDParser } from '../src/dtd-parser.js';
import fs from 'fs';
import path from 'path';

describe('DTDParser', () => {
  let parser;

  beforeAll(() => {
    parser = new DTDParser();
  });

  describe('Basic Parsing', () => {
    test('should parse a simple DTD file', async () => {
      // Create a simple test DTD
      const testDtd = `
<!ELEMENT article (title, author+)>
<!ELEMENT title (#PCDATA)>
<!ELEMENT author (#PCDATA)>
<!ATTLIST article id ID #REQUIRED>
      `;

      const testPath = 'test-data/simple.dtd';
      fs.mkdirSync('test-data', { recursive: true });
      fs.writeFileSync(testPath, testDtd);

      const schema = await parser.parse(testPath);

      expect(schema).toBeDefined();
      expect(schema.metadata).toBeDefined();
      expect(schema.elements).toBeDefined();
      expect(schema.elements.article).toBeDefined();
      expect(schema.elements.title).toBeDefined();
      expect(schema.elements.author).toBeDefined();

      // Cleanup
      fs.unlinkSync(testPath);
      fs.rmSync('test-data', { recursive: true, force: true });
    });

    test('should extract element content models', () => {
      const model = parser.parseContentModel('(title, author+, body?)');
      
      expect(model.children).toContain('title');
      expect(model.children).toContain('author');
      expect(model.children).toContain('body');
    });

    test('should handle EMPTY content model', () => {
      const model = parser.parseContentModel('EMPTY');
      
      expect(model.type).toBe('empty');
    });

    test('should handle PCDATA content model', () => {
      const model = parser.parseContentModel('(#PCDATA)');
      
      expect(model.type).toBe('pcdata');
      expect(model.mixed).toBe(false);
    });

    test('should handle mixed content model', () => {
      const model = parser.parseContentModel('(#PCDATA | bold | italic)*');
      
      expect(model.type).toBe('pcdata');
      expect(model.mixed).toBe(true);
    });

    test('should classify required and optional child elements from content models', async () => {
      const testDtd = `
<!ELEMENT article (title, author+, abstract?)>
<!ELEMENT title (#PCDATA)>
<!ELEMENT author (#PCDATA)>
<!ELEMENT abstract (#PCDATA)>
      `;

      const testPath = 'test-data/validation.dtd';
      fs.mkdirSync('test-data', { recursive: true });
      fs.writeFileSync(testPath, testDtd);

      const schema = await parser.parse(testPath);
      const articleValidation = schema.elements.article.validation;

      expect(articleValidation.requiredChildren).toEqual(expect.arrayContaining(['title', 'author']));
      expect(articleValidation.requiredChildren).toHaveLength(2);
      expect(articleValidation.optionalChildren).toEqual(['abstract']);

      fs.unlinkSync(testPath);
      fs.rmSync('test-data', { recursive: true, force: true });
    });
  });

  describe('Attribute Extraction', () => {
    test('should extract attributes from ATTLIST', () => {
      const attlistContent = 'id ID #REQUIRED type CDATA #IMPLIED';
      const attrs = parser.parseAttributeList(attlistContent);

      expect(attrs).toHaveLength(2);
      expect(attrs[0].name).toBe('id');
      expect(attrs[0].required).toBe(true);
      expect(attrs[1].name).toBe('type');
      expect(attrs[1].required).toBe(false);
    });
  });

  describe('Cardinality Extraction', () => {
    test('should extract cardinality from quantifiers', () => {
      const ast = [
        { type: 'element', name: 'title' },
        { type: 'quantifier', quantifier: '+', value: { type: 'element', name: 'author' } },
        { type: 'quantifier', quantifier: '?', value: { type: 'element', name: 'body' } }
      ];

      const cardinality = parser.extractCardinality(ast);

      expect(cardinality.title).toEqual({ min: 1, max: 1 });
      expect(cardinality.author).toEqual({ min: 1, max: Infinity });
      expect(cardinality.body).toEqual({ min: 0, max: 1 });
    });
  });

  describe('Error Handling', () => {
    test('should throw error for non-existent DTD file', async () => {
      await expect(parser.parse('non-existent.dtd')).rejects.toThrow('DTD file not found');
    });
  });
});
