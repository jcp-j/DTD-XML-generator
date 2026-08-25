#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

const projectRoot = process.cwd();
const configsDir = path.join(projectRoot, 'configs');
const schemasDir = path.join(projectRoot, 'schemas');

function toSafeTag(name) {
  return name.replace(/[^A-Za-z0-9:_-]+/g, '-');
}

function makeTemplate(elementName, elementDef) {
  const safeName = toSafeTag(elementName);
  if (elementDef?.type === 'empty') {
    return `<${elementName}/>`;
  }

  if (elementDef?.children && elementDef.children.length > 0) {
    const child = elementDef.children.find((c) => !c.startsWith('%') && !c.startsWith('#'));
    if (child) {
      return `<${elementName}><${child}>Sample ${safeName}</${child}></${elementName}>`;
    }
  }

  return `<${elementName}>Sample ${safeName}</${elementName}>`;
}

function ensureConfigCoverage(schemaFile, configFile) {
  const schema = JSON.parse(fs.readFileSync(schemaFile, 'utf8'));
  const config = yaml.load(fs.readFileSync(configFile, 'utf8')) || {};

  const existingMandatory = new Set(Object.keys(config.mandatory || {}));
  const existingOptional = new Set(Object.keys(config.optional || {}));

  const allSchemaElements = Object.keys(schema.elements || {});

  if (config.optional) {
    for (const value of Object.values(config.optional)) {
      if (value && typeof value === 'object') value.probability = 1.0;
    }
  }

  for (const elementName of allSchemaElements) {
    if (existingMandatory.has(elementName) || existingOptional.has(elementName)) continue;
    const elementDef = schema.elements[elementName] || {};
    config.optional = config.optional || {};
    config.optional[elementName] = { probability: 1.0, content: { template: makeTemplate(elementName, elementDef) } };
  }

  fs.writeFileSync(configFile, yaml.dump(config, { lineWidth: -1, noRefs: true }), 'utf8');
  console.log(`Updated ${path.relative(projectRoot, configFile)} with ${Object.keys(config.optional || {}).length} optional entries and probability=1.0`);
}

for (const schemaFileName of fs.readdirSync(schemasDir).filter((f) => f.endsWith('-schema.json'))) {
  const schemaPath = path.join(schemasDir, schemaFileName);
  const configFileName = schemaFileName.replace('-schema.json', '-config.yml');
  const configPath = path.join(configsDir, configFileName);

  if (!fs.existsSync(configPath)) continue;
  ensureConfigCoverage(schemaPath, configPath);
}
