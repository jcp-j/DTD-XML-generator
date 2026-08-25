const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// paths may need adjustment if you run from another directory
const schemaFile = path.resolve(__dirname, 'schemas/ACSJournal-v103-schema.json');
const configFile = path.resolve(__dirname, 'configs/ACSJournal-v103-config-comprehensive.yml');

// read schema and config
const schema = JSON.parse(fs.readFileSync(schemaFile, 'utf8'));
let config = yaml.load(fs.readFileSync(configFile, 'utf8'));

// collect elements that are optional (child cardinality min=0)
const optionalElements = new Set();
const elements = schema.elements || {};
for (const [elementName, info] of Object.entries(elements)) {
  const card = info.cardinality || {};
  for (const [childName, range] of Object.entries(card)) {
    if (range && typeof range === 'object' && range.min === 0) {
      optionalElements.add(childName);
    }
  }
}

console.log('Found', optionalElements.size, 'optional elements in schema');

// ensure config.optional exists and add missing elements
config.optional = config.optional || {};
for (const el of optionalElements) {
  if (!config.optional[el]) {
    // use a very simple placeholder template
    config.optional[el] = {
      probability: 1,
      parent: `//${el}`,
      content: {
        template: `<${el}>{content}</${el}>`,
        content: ['REPLACE_ME']
      }
    };
  }
}

// write updated config back to file
fs.writeFileSync(configFile, yaml.dump(config, { lineWidth: Infinity }));
console.log('Updated config written to', configFile);
