import { describe, test, expect } from '@jest/globals';
import fs from 'fs';
import { DTDParser } from '../src/dtd-parser.js';
import { ConfigGenerator } from '../src/config-generator.js';

describe('ConfigGenerator', () => {
  test('should use DTD validation metadata to mark required and optional children', async () => {
    const testDtd = `
<!ELEMENT document (heading, contributor+, note?)>
<!ELEMENT heading (#PCDATA)>
<!ELEMENT contributor (#PCDATA)>
<!ELEMENT note (#PCDATA)>
    `;

    const testPath = 'test-data/config-validation.dtd';
    fs.mkdirSync('test-data', { recursive: true });
    fs.writeFileSync(testPath, testDtd);

    const parser = new DTDParser();
    const schema = await parser.parse(testPath);

    const generator = new ConfigGenerator();
    const config = await generator.generate(schema);

    expect(config.validation).toHaveProperty('document');
    expect(config.mandatory).toHaveProperty('heading');
    expect(config.mandatory).toHaveProperty('contributor');
    expect(config.optional).toHaveProperty('note');

    fs.unlinkSync(testPath);
    fs.rmSync('test-data', { recursive: true, force: true });
  });
});
