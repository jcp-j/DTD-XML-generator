import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { CoverageTracker } from '../src/coverage-tracker.js';
import fs from 'fs';
import path from 'path';

describe('CoverageTracker', () => {
  let tracker;
  const tmpDir = 'test-data/coverage';

  beforeAll(() => {
    tracker = new CoverageTracker();
    // ensure clean temp directory
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
    fs.mkdirSync(tmpDir, { recursive: true });
  });

  afterAll(() => {
    if (fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('analyzeXMLFiles should expand glob patterns and collect element names', () => {
    // create two small xml files
    const xml1 = `<?xml version="1.0"?>\n<root><foo/></root>`;
    const xml2 = `<?xml version="1.0"?>\n<root><bar/><foo/></root>`;
    const p1 = path.join(tmpDir, 'a1.xml');
    const p2 = path.join(tmpDir, 'a2.xml');
    fs.writeFileSync(p1, xml1, 'utf8');
    fs.writeFileSync(p2, xml2, 'utf8');

    const covered = tracker.analyzeXMLFiles([path.join(tmpDir, '*.xml')]);
    expect(covered.has('root')).toBe(true);
    expect(covered.has('foo')).toBe(true);
    expect(covered.has('bar')).toBe(true);
  });

  test('calculateStatistics should return correct stats', () => {
    const all = ['root', 'foo', 'bar', 'baz'];
    const coveredSet = new Set(['root', 'foo']);
    const stats = tracker.calculateStatistics(all, coveredSet);
    expect(stats.total).toBe(4);
    expect(stats.covered).toBe(2);
    expect(stats.percentage).toBe(50);
    expect(stats.uncoveredElements).toEqual(['bar', 'baz']);
  });
});