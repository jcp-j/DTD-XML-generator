/**
 * Script to enhance basic configs with comprehensive templates
 * Based on art570-config-comprehensive.yml structure
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// Read art570 comprehensive config as template
const art570Config = yaml.load(fs.readFileSync('configs/art570-config-comprehensive.yml', 'utf8'));

// Function to create comprehensive config for book570
function createBook570ComprehensiveConfig() {
  const schema = JSON.parse(fs.readFileSync('schemas/book570-schema.json', 'utf8'));
  
  const config = {
    namespaces: {
      ce: "http://www.elsevier.com/xml/common/dtd",
      sa: "http://www.elsevier.com/xml/common/struct-aff/dtd",
      sb: "http://www.elsevier.com/xml/common/struct-bib/dtd",
      mml: "http://www.w3.org/1998/Math/MathML",
      xlink: "http://www.w3.org/1999/xlink"
    },
    root: {
      element: "book",
      doctype: '<!DOCTYPE book PUBLIC "-//ES//DTD book DTD version 5.7.0//EN//XML" "book570.dtd">',
      attributes: {
        docsubtype: "bk"
      }
    },
    mandatory: {
      "item-info": art570Config.mandatory["item-info"], // Reuse from art570
      "ce:floats": art570Config.mandatory["ce:floats"], // Reuse from art570
      head: art570Config.mandatory.head // Reuse from art570
    },
    optional: {
      "ce:abstract": art570Config.optional["ce:abstract"],
      "ce:keywords": art570Config.optional["ce:keywords"],
      body: art570Config.optional.body,
      tail: art570Config.optional.tail
    },
    fields: art570Config.fields,
    attributes: art570Config.attributes
  };
  
  return config;
}

// Function to create comprehensive config for si570
function createSI570ComprehensiveConfig() {
  const schema = JSON.parse(fs.readFileSync('schemas/si570-schema.json', 'utf8'));
  
  const config = {
    namespaces: {
      ce: "http://www.elsevier.com/xml/common/dtd",
      sa: "http://www.elsevier.com/xml/common/struct-aff/dtd",
      sb: "http://www.elsevier.com/xml/common/struct-bib/dtd",
      mml: "http://www.w3.org/1998/Math/MathML",
      xlink: "http://www.w3.org/1999/xlink"
    },
    root: {
      element: "issue",
      doctype: '<!DOCTYPE issue PUBLIC "-//ES//DTD serial issue DTD version 5.7.0//EN//XML" "si570.dtd">',
      attributes: {
        docsubtype: "iss"
      }
    },
    mandatory: {
      "item-info": art570Config.mandatory["item-info"],
      "ce:floats": art570Config.mandatory["ce:floats"],
      head: art570Config.mandatory.head
    },
    optional: {
      "ce:abstract": art570Config.optional["ce:abstract"],
      "ce:keywords": art570Config.optional["ce:keywords"],
      body: art570Config.optional.body,
      tail: art570Config.optional.tail
    },
    fields: art570Config.fields,
    attributes: art570Config.attributes
  };
  
  return config;
}

// Generate configs
console.log('Generating comprehensive configs...');

try {
  // Book570
  const book570Config = createBook570ComprehensiveConfig();
  fs.writeFileSync('configs/book570-config-comprehensive.yml', yaml.dump(book570Config, { lineWidth: -1 }), 'utf8');
  console.log('✅ Created configs/book570-config-comprehensive.yml');
  
  // SI570
  const si570Config = createSI570ComprehensiveConfig();
  fs.writeFileSync('configs/si570-config-comprehensive.yml', yaml.dump(si570Config, { lineWidth: -1 }), 'utf8');
  console.log('✅ Created configs/si570-config-comprehensive.yml');
  
  console.log('\n✅ All comprehensive configs generated!');
  console.log('\nNext steps:');
  console.log('1. Generate XML with new configs:');
  console.log('   node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config-comprehensive.yml --count 3 --output output/book570');
  console.log('   node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config-comprehensive.yml --count 3 --output output/si570');
  
} catch (error) {
  console.error('Error generating configs:', error.message);
  process.exit(1);
}
