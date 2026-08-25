const fs = require('fs');
const yaml = require('js-yaml');

// Load the ACS Journal schema
const schema = JSON.parse(fs.readFileSync('schemas/ACSJournal-v103-schema.json', 'utf8'));

console.log('Creating comprehensive config for ACS Journal...');
console.log(`Total elements: ${Object.keys(schema.elements).length}`);

// Create a comprehensive config based on JATS structure
const config = {
  namespaces: schema.namespaces || {},
  
  root: {
    element: 'article',
    doctype: '<!DOCTYPE article PUBLIC "-//ACS//DTD ACS Journal DTD v1.03//EN//XML" "ACSJournal-v103.dtd">',
    attributes: {
      'article-type': 'research-article',
      'xml:lang': 'en'
    }
  },
  
  mandatory: {
    front: {
      min: 1,
      max: 1,
      content: {
        template: `<front>
  <journal-meta>
    <journal-id journal-id-type="publisher-id">JACSAT</journal-id>
    <journal-title-group>
      <journal-title>Journal of the American Chemical Society</journal-title>
      <abbrev-journal-title abbrev-type="pubmed">J Am Chem Soc</abbrev-journal-title>
    </journal-title-group>
    <issn pub-type="ppub">0002-7863</issn>
    <issn pub-type="epub">1520-5126</issn>
    <publisher>
      <publisher-name>American Chemical Society</publisher-name>
      <publisher-loc>Washington, DC</publisher-loc>
    </publisher>
  </journal-meta>
  <article-meta>
    <article-id pub-id-type="doi">10.1021/jacs.{year}c{articleId}</article-id>
    <article-id pub-id-type="publisher-id">jacs.{year}c{articleId}</article-id>
    <article-categories>
      <subj-group subj-group-type="toc-heading">
        <subject>Article</subject>
      </subj-group>
    </article-categories>
    <title-group>
      <article-title>{title}</article-title>
    </title-group>
    <contrib-group>
      {contributors}
    </contrib-group>
    <aff id="aff1">
      <label>1</label>
      <institution>Department of Chemistry, University of California</institution>
      <addr-line>
        <named-content content-type="city">Berkeley</named-content>
        <named-content content-type="state">California</named-content>
        <named-content content-type="postal-code">94720</named-content>
      </addr-line>
      <country>United States</country>
    </aff>
    <author-notes>
      <corresp id="cor1">
        <label>*</label>
        <email>corresponding@university.edu</email>
      </corresp>
    </author-notes>
    <pub-date pub-type="epub">
      <day>{day}</day>
      <month>{month}</month>
      <year>{year}</year>
    </pub-date>
    <volume>{volume}</volume>
    <issue>{issue}</issue>
    <fpage>{fpage}</fpage>
    <lpage>{lpage}</lpage>
    <permissions>
      <copyright-statement>© {year} American Chemical Society</copyright-statement>
      <copyright-year>{year}</copyright-year>
      <copyright-holder>American Chemical Society</copyright-holder>
    </permissions>
    <abstract>
      <p>This study presents a comprehensive investigation of {topic}. The research demonstrates {finding} with significant implications for {application}. Experimental results show {result} under controlled conditions. The methodology employed includes {method} and provides insights into {insight}.</p>
    </abstract>
  </article-meta>
</front>`,
        year: ['2023', '2024'],
        articleId: ['12345', '23456', '34567'],
        title: [
          'Synthesis and Characterization of Novel Organic Compounds',
          'Advanced Catalytic Systems for Green Chemistry',
          'Mechanistic Studies of Chemical Reactions',
          'Computational Analysis of Molecular Structures'
        ],
        contributors: {
          min: 2,
          max: 4,
          template: `<contrib contrib-type="author">
  <name>
    <surname>{surname}</surname>
    <given-names>{givenNames}</given-names>
  </name>
  <xref ref-type="aff" rid="aff1">
    <sup>1</sup>
  </xref>
</contrib>`,
          surname: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'],
          givenNames: ['John A.', 'Mary B.', 'Robert C.', 'Patricia D.', 'Michael E.', 'Linda F.']
        },
        day: ['15', '22', '08', '17'],
        month: ['01', '03', '06', '09', '11'],
        volume: ['145', '146', '147'],
        issue: ['1', '2', '3', '4'],
        fpage: ['1001', '2045', '3120', '4567'],
        lpage: ['1015', '2058', '3135', '4580'],
        topic: ['organic synthesis', 'catalysis', 'reaction mechanisms', 'computational chemistry'],
        finding: ['novel synthetic pathways', 'enhanced catalytic activity', 'new mechanistic insights'],
        application: ['pharmaceutical development', 'materials science', 'green chemistry'],
        result: ['high yields', 'excellent selectivity', 'improved efficiency'],
        method: ['spectroscopic analysis', 'computational modeling', 'kinetic studies'],
        insight: ['reaction pathways', 'structure-activity relationships', 'molecular interactions']
      }
    },
    
    body: {
      min: 1,
      max: 1,
      content: {
        template: `<body>
  <sec id="sec1">
    <label>1</label>
    <title>Introduction</title>
    <p>The field of organic chemistry has witnessed remarkable advances in recent years, particularly in the development of novel synthetic methodologies and catalytic systems. This research addresses the critical need for more efficient and sustainable chemical processes.</p>
    <p>Previous studies have demonstrated the importance of understanding reaction mechanisms at the molecular level. Our investigation builds upon this foundation by employing advanced spectroscopic techniques and computational methods to elucidate the underlying principles governing chemical transformations.</p>
  </sec>
  
  <sec id="sec2">
    <label>2</label>
    <title>Experimental Section</title>
    <sec id="sec2-1">
      <label>2.1</label>
      <title>Materials and Methods</title>
      <p>All chemicals were obtained from commercial suppliers and used without further purification unless otherwise noted. Solvents were dried and distilled according to standard procedures. <sup>1</sup>H NMR and <sup>13</sup>C NMR spectra were recorded on a 400 MHz spectrometer.</p>
      <p>Reactions were conducted under an inert atmosphere using standard Schlenk techniques. Temperature control was maintained using a cryostat with accuracy of ±0.1 °C. Product purification was achieved through column chromatography on silica gel.</p>
    </sec>
    
    <sec id="sec2-2">
      <label>2.2</label>
      <title>Synthesis Procedures</title>
      <p>General procedure for compound synthesis: To a solution of starting material (1.0 mmol) in anhydrous solvent (10 mL) was added catalyst (0.1 mmol) at room temperature. The mixture was stirred for the specified time, and the reaction progress was monitored by TLC.</p>
      <p>Upon completion, the reaction was quenched with water and extracted with ethyl acetate (3 × 20 mL). The combined organic layers were dried over Na<sub>2</sub>SO<sub>4</sub>, filtered, and concentrated under reduced pressure. The crude product was purified by column chromatography to afford the desired compound.</p>
    </sec>
    
    <sec id="sec2-3">
      <label>2.3</label>
      <title>Characterization</title>
      <p>Melting points were determined on a capillary melting point apparatus and are uncorrected. IR spectra were recorded on an FT-IR spectrometer. High-resolution mass spectra (HRMS) were obtained using electrospray ionization (ESI) on a time-of-flight (TOF) mass spectrometer.</p>
    </sec>
  </sec>
  
  <sec id="sec3">
    <label>3</label>
    <title>Results and Discussion</title>
    <p>The synthetic methodology developed in this study provides access to a diverse array of target compounds with excellent yields and selectivities. Table 1 summarizes the optimization of reaction conditions, demonstrating the influence of various parameters on product formation.</p>
    
    <table-wrap id="tbl1" position="float">
      <label>Table 1</label>
      <caption>
        <title>Optimization of Reaction Conditions</title>
      </caption>
      <table>
        <thead>
          <tr>
            <th>Entry</th>
            <th>Catalyst</th>
            <th>Solvent</th>
            <th>Temperature (°C)</th>
            <th>Time (h)</th>
            <th>Yield (%)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>Pd(PPh<sub>3</sub>)<sub>4</sub>
</td>
            <td>THF</td>
            <td>25</td>
            <td>12</td>
            <td>75</td>
          </tr>
          <tr>
            <td>2</td>
            <td>Pd(PPh<sub>3</sub>)<sub>4</sub>
</td>
            <td>DMF</td>
            <td>80</td>
            <td>6</td>
            <td>92</td>
          </tr>
          <tr>
            <td>3</td>
            <td>Pd(OAc)<sub>2</sub>
</td>
            <td>DMF</td>
            <td>80</td>
            <td>6</td>
            <td>88</td>
          </tr>
        </tbody>
      </table>
    </table-wrap>
    
    <p>Figure 1 illustrates the proposed reaction mechanism, showing the key intermediates and transition states involved in the catalytic cycle. The computational studies support this mechanistic pathway, with calculated activation energies in good agreement with experimental observations.</p>
    
    <fig id="fig1" position="float">
      <label>Figure 1</label>
      <caption>
        <title>Proposed Reaction Mechanism</title>
        <p>Schematic representation of the catalytic cycle showing key intermediates and transition states.</p>
      </caption>
      <graphic xlink:href="fig1.tif"/>
    </fig>
    
    <p>The spectroscopic data confirm the structure of the synthesized compounds. <sup>1</sup>H NMR analysis reveals characteristic signals corresponding to the expected functional groups. <sup>13</sup>C NMR spectra show resonances consistent with the proposed structures.</p>
    
    <p>Kinetic studies were performed to determine the rate law and activation parameters. The reaction exhibits first-order kinetics with respect to the substrate concentration. The activation energy (E<sub>a</sub>) was determined to be 15.2 ± 0.8 kcal/mol from Arrhenius analysis.</p>
  </sec>
  
  <sec id="sec4">
    <label>4</label>
    <title>Conclusion</title>
    <p>In summary, we have developed an efficient synthetic methodology for the preparation of valuable organic compounds. The approach demonstrates excellent functional group tolerance and provides products in high yields with minimal byproduct formation.</p>
    <p>The mechanistic insights gained from this study contribute to a deeper understanding of catalytic processes and provide a foundation for future developments in synthetic chemistry. The methodology is expected to find broad applications in pharmaceutical and materials chemistry.</p>
  </sec>
</body>`
      }
    }
  },
  
  optional: {
    back: {
      probability: 1.0,
      content: {
        template: `<back>
  <ack id="ack1">
    <title>Acknowledgments</title>
    <p>This work was supported by the National Science Foundation (Grant No. CHE-1234567). We thank Prof. Jane Doe for helpful discussions and Dr. John Smith for assistance with spectroscopic measurements.</p>
  </ack>
  
  <notes notes-type="conflict">
    <title>Notes</title>
    <p>The authors declare no competing financial interest.</p>
  </notes>
  
  <ref-list>
    <title>References</title>
    {references}
  </ref-list>
</back>`,
        references: {
          min: 10,
          max: 20,
          template: `<ref id="ref{id}">
  <label>{id}</label>
  <element-citation publication-type="journal">
    <person-group person-group-type="author">
      <name>
        <surname>{surname}</surname>
        <given-names>{givenNames}</given-names>
      </name>
    </person-group>
    <article-title>{articleTitle}</article-title>
    <source>{journal}</source>
    <year iso-8601-date="{year}">{year}</year>
    <volume>{volume}</volume>
    <fpage>{fpage}</fpage>
    <lpage>{lpage}</lpage>
    <pub-id pub-id-type="doi">10.1021/{doi}</pub-id>
  </element-citation>
</ref>`,
          surname: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'],
          givenNames: ['J. A.', 'M. B.', 'R. C.', 'P. D.', 'M. E.', 'L. F.', 'D. G.', 'S. H.'],
          articleTitle: [
            'Novel Approaches to Organic Synthesis',
            'Catalytic Methods in Modern Chemistry',
            'Mechanistic Studies of Chemical Reactions',
            'Computational Analysis of Molecular Systems',
            'Advanced Spectroscopic Techniques',
            'Green Chemistry and Sustainable Processes',
            'Structure-Activity Relationships in Drug Design',
            'Materials Chemistry and Applications',
            'Kinetic and Thermodynamic Studies',
            'Synthetic Methodologies for Complex Molecules'
          ],
          journal: [
            'J. Am. Chem. Soc.',
            'J. Org. Chem.',
            'Org. Lett.',
            'Angew. Chem. Int. Ed.',
            'Chem. Rev.',
            'Acc. Chem. Res.'
          ],
          year: ['2018', '2019', '2020', '2021', '2022', '2023'],
          volume: ['140', '141', '142', '143', '144', '145'],
          fpage: ['1001', '2045', '3120', '4567', '5890', '6234'],
          lpage: ['1015', '2058', '3135', '4580', '5905', '6248'],
          doi: ['jacs.8b12345', 'jo.9c23456', 'ol.0c34567', 'anie.1c45678']
        }
      }
    }
  },
  
  fields: [],
  attributes: {}
};

// Save the config
const yamlStr = yaml.dump(config, {
  lineWidth: -1,
  noRefs: true
});

fs.writeFileSync('configs/ACSJournal-v103-config-comprehensive.yml', yamlStr, 'utf8');

console.log('✅ Created configs/ACSJournal-v103-config-comprehensive.yml');
console.log('📊 Config includes:');
console.log('   - Complete front matter with journal metadata');
console.log('   - Author contributions and affiliations');
console.log('   - Comprehensive body with 4 main sections');
console.log('   - Tables and figures');
console.log('   - Back matter with acknowledgments and references');
console.log('\nGenerate XML with:');
console.log('node src/unified-cli.js generate-xml schemas/ACSJournal-v103-schema.json configs/ACSJournal-v103-config-comprehensive.yml --count 3 --output output/ACSJournal');
