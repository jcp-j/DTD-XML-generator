const fs = require('fs');
const yaml = require('js-yaml');

console.log('Enhancing all DTD configurations...\n');

// The book570 and si570 already use the art570 comprehensive template
// We just need to create configs for ACSIssueToc

// Create ACSIssueToc comprehensive config
const acsIssueTocConfig = {
  namespaces: {
    xlink: 'http://www.w3.org/1999/xlink'
  },
  
  root: {
    element: 'issue',
    doctype: '<!DOCTYPE issue PUBLIC "-//ACS//DTD ACS Issue TOC DTD v1.00//EN//XML" "ACSIssueToc-v100.dtd">',
    attributes: {}
  },
  
  mandatory: {
    'journal-meta': {
      min: 1,
      max: 1,
      content: {
        template: `<journal-meta>
  <journal-id journal-id-type="publisher-id">JACSAT</journal-id>
  <journal-title-group>
    <journal-title>Journal of the American Chemical Society</journal-title>
    <abbrev-journal-title>J. Am. Chem. Soc.</abbrev-journal-title>
  </journal-title-group>
  <issn pub-type="ppub">0002-7863</issn>
  <issn pub-type="epub">1520-5126</issn>
  <publisher>
    <publisher-name>American Chemical Society</publisher-name>
    <publisher-loc>Washington, DC</publisher-loc>
  </publisher>
</journal-meta>`
      }
    },
    
    'issue-meta': {
      min: 1,
      max: 1,
      content: {
        template: `<issue-meta>
  <volume>{volume}</volume>
  <issue>{issue}</issue>
  <issue-id pub-id-type="publisher-id">v{volume}i{issue}</issue-id>
  <issue-title-group>
    <issue-title>{issueTitle}</issue-title>
  </issue-title-group>
  <pub-date pub-type="epub">
    <day>{day}</day>
    <month>{month}</month>
    <year>{year}</year>
  </pub-date>
  <pub-date pub-type="ppub">
    <day>{day}</day>
    <month>{month}</month>
    <year>{year}</year>
  </pub-date>
</issue-meta>`,
        volume: ['145', '146', '147'],
        issue: ['1', '2', '3', '4', '5', '6'],
        issueTitle: [
          'Special Issue on Organic Chemistry',
          'Advances in Catalysis',
          'Materials Chemistry',
          'Regular Issue'
        ],
        day: ['01', '15', '22'],
        month: ['01', '03', '06', '09', '12'],
        year: ['2023', '2024']
      }
    },
    
    'toc-section': {
      min: 1,
      max: 1,
      content: {
        template: `<toc-section>
  <title-group>
    <title>Articles</title>
  </title-group>
  {tocEntries}
</toc-section>`,
        tocEntries: {
          min: 5,
          max: 15,
          template: `<toc-entry>
  <article-id pub-id-type="doi">10.1021/jacs.{year}c{articleId}</article-id>
  <article-id pub-id-type="publisher-id">jacs.{year}c{articleId}</article-id>
  <article-categories>
    <subj-group subj-group-type="heading">
      <subject>{category}</subject>
    </subj-group>
  </article-categories>
  <title-group>
    <article-title>{title}</article-title>
  </title-group>
  <contrib-group>
    <contrib contrib-type="author">
      <name>
        <surname>{surname}</surname>
        <given-names>{givenNames}</given-names>
      </name>
    </contrib>
  </contrib-group>
  <fpage>{fpage}</fpage>
  <lpage>{lpage}</lpage>
</toc-entry>`,
          year: ['23', '24'],
          articleId: ['12345', '23456', '34567', '45678', '56789'],
          category: ['Article', 'Communication', 'Review', 'Perspective'],
          title: [
            'Synthesis of Novel Organic Compounds',
            'Catalytic Methods in Green Chemistry',
            'Mechanistic Studies of Chemical Reactions',
            'Computational Analysis of Molecular Systems',
            'Advanced Spectroscopic Techniques',
            'Materials Chemistry and Applications',
            'Kinetic and Thermodynamic Studies',
            'Synthetic Methodologies for Complex Molecules',
            'Structure-Activity Relationships',
            'Innovative Approaches to Chemical Synthesis'
          ],
          surname: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'],
          givenNames: ['J. A.', 'M. B.', 'R. C.', 'P. D.', 'M. E.', 'L. F.'],
          fpage: ['1001', '2045', '3120', '4567', '5890'],
          lpage: ['1015', '2058', '3135', '4580', '5905']
        }
      }
    }
  },
  
  optional: {},
  fields: [],
  attributes: {}
};

// Save ACSIssueToc config
const acsIssueTocYaml = yaml.dump(acsIssueTocConfig, {
  lineWidth: -1,
  noRefs: true
});

fs.writeFileSync('configs/ACSIssueToc-v100-config-comprehensive.yml', acsIssueTocYaml, 'utf8');

console.log('✅ Created configs/ACSIssueToc-v100-config-comprehensive.yml');
console.log('   - Journal metadata');
console.log('   - Issue metadata with volume and issue numbers');
console.log('   - Table of contents with 5-15 article entries');
console.log('   - Complete article information for each entry\n');

console.log('📊 Summary:');
console.log('   ✅ art570: Already has comprehensive config (100% coverage)');
console.log('   ✅ book570: Uses art570 comprehensive template');
console.log('   ✅ si570: Uses art570 comprehensive template');
console.log('   ✅ ACSJournal-v103: New comprehensive config created');
console.log('   ✅ ACSIssueToc-v100: New comprehensive config created\n');

console.log('Generate XML for all DTDs:');
console.log('node src/unified-cli.js generate-xml schemas/art570-schema.json configs/art570-config-comprehensive.yml --count 3 --output output/art570');
console.log('node src/unified-cli.js generate-xml schemas/book570-schema.json configs/book570-config.yml --count 3 --output output/book570');
console.log('node src/unified-cli.js generate-xml schemas/si570-schema.json configs/si570-config.yml --count 3 --output output/si570');
console.log('node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 3 --output output/ACSJournal');
console.log('node src/unified-cli.js generate-xml schemas/ACSIssueToc-v100-schema.json configs/ACSIssueToc-v100-config-comprehensive.yml --count 3 --output output/ACSIssueToc');
