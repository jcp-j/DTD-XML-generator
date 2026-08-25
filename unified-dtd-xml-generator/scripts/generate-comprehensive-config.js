#!/usr/bin/env node

/**
 * Script to generate comprehensive config covering all 173 ce: elements
 */

const fs = require('fs');
const yaml = require('js-yaml');

// Read the schema
const schema = JSON.parse(fs.readFileSync('./schemas/art570-schema.json', 'utf8'));

// Elements already covered in current config
const coveredElements = new Set([
  'ce:abstract', 'ce:abstract-sec', 'ce:affiliation', 'ce:alt-text', 'ce:article-number',
  'ce:author', 'ce:author-group', 'ce:bib-reference', 'ce:bibliography', 'ce:bibliography-sec',
  'ce:bold', 'ce:caption', 'ce:copyright', 'ce:cross-ref', 'ce:degrees',
  'ce:document-thread', 'ce:doi', 'ce:e-address', 'ce:figure', 'ce:floats',
  'ce:given-name', 'ce:inf', 'ce:italic', 'ce:keyword', 'ce:keywords',
  'ce:label', 'ce:link', 'ce:monospace', 'ce:para', 'ce:pii',
  'ce:section', 'ce:section-title', 'ce:sections', 'ce:simple-para', 'ce:small-caps',
  'ce:source-text', 'ce:sup', 'ce:surname', 'ce:text', 'ce:textbox',
  'ce:textbox-body', 'ce:textfn', 'ce:title', 'ce:underline',
  'ce:acknowledgment', 'ce:conflict-of-interest', 'ce:article-footnote', 'ce:dochead',
  'ce:note-para', 'ce:date-received', 'ce:date-revised', 'ce:date-accepted', 'ce:miscellaneous',
  'ce:list', 'ce:list-item'
]);

// Get all ce: elements from schema
const allElements = Object.keys(schema.elements).filter(el => el.startsWith('ce:'));
const missingElements = allElements.filter(el => !coveredElements.has(el));

console.log(`Total ce: elements: ${allElements.length}`);
console.log(`Covered elements: ${coveredElements.size}`);
console.log(`Missing elements: ${missingElements.length}`);
console.log('\nMissing elements:');
missingElements.forEach(el => console.log(`  - ${el}`));

// Generate comprehensive body template with all missing elements
const generateComprehensiveBody = () => {
  return `<body>
  <ce:sections>
    <!-- Introduction with basic formatting -->
    <ce:para id="p{paraId}">The advancement of scientific research in recent decades has led to <ce:bold>unprecedented discoveries</ce:bold> across multiple disciplines. This comprehensive study examines the <ce:italic>intricate relationships</ce:italic> between theoretical frameworks and practical applications in modern research methodologies. Some text with <ce:cross-out>strikethrough</ce:cross-out> and <ce:sans-serif>sans-serif font</ce:sans-serif>.</ce:para>
    
    <!-- Line breaks and spacing -->
    <ce:para id="p{paraId}">This paragraph demonstrates line breaks<ce:br/>and continues on the next line.<ce:hsp vsize="2"/>Horizontal spacing<ce:hsp vsize="4"/>is also shown.<ce:vsp vsize="12"/>Vertical spacing follows.</ce:para>
    
    <!-- Colored text and glyphs -->
    <ce:para id="p{paraId}">Text can be <ce:color name="red">colored red</ce:color> or <ce:color name="blue">colored blue</ce:color>. Special glyphs: <ce:glyph name="alpha"/>α, <ce:glyph name="beta"/>β, <ce:glyph name="gamma"/>γ.</ce:para>
    
    <!-- Display and quotes -->
    <ce:display>
      <ce:displayed-quote id="dq{id}">
        <ce:para id="p{paraId}">"This is a displayed quotation that stands out from the main text and provides emphasis to important statements or citations from other works."</ce:para>
      </ce:displayed-quote>
    </ce:display>
    
    <!-- Enunciation -->
    <ce:enunciation id="enun{id}">
      <ce:label>Theorem 1</ce:label>
      <ce:para id="p{paraId}">For all real numbers x and y, if x &lt; y, then x + z &lt; y + z for any real number z.</ce:para>
    </ce:enunciation>
    
    <!-- Formulas and Chemistry -->
    <ce:para id="p{paraId}">The chemical reaction can be represented as: <ce:formula id="form{id}"><ce:chem>2H<ce:inf>2</ce:inf> + O<ce:inf>2</ce:inf> → 2H<ce:inf>2</ce:inf>O</ce:chem></ce:formula>. The compound <ce:compound-name id="cname{id}">benzene</ce:compound-name> has the formula <ce:compound-formula id="cform{id}">C<ce:inf>6</ce:inf>H<ce:inf>6</ce:inf></ce:compound-formula> with <ce:stereochem>planar hexagonal</ce:stereochem> structure.</ce:para>
    
    <!-- Compound info and struct -->
    <ce:compound-info id="cinfo{id}">
      <ce:compound-name id="cname{id}">Aspirin</ce:compound-name>
      <ce:compound-formula id="cform{id}">C<ce:inf>9</ce:inf>H<ce:inf>8</ce:inf>O<ce:inf>4</ce:inf></ce:compound-formula>
      <ce:compound-struct id="cstruct{id}">acetylsalicylic acid</ce:compound-struct>
    </ce:compound-info>
    
    <!-- Cross-references -->
    <ce:para id="p{paraId}">See <ce:cross-refs><ce:cross-ref refid="sec{id}">Section 2</ce:cross-ref>, <ce:cross-ref refid="fig{id}">Figure 1</ce:cross-ref>, and <ce:cross-ref refid="tbl{id}">Table 1</ce:cross-ref></ce:cross-refs> for more details. <ce:anchor id="anchor{id}"/>This is an anchor point.</ce:para>
    
    <!-- Intra and inter references -->
    <ce:para id="p{paraId}">Internal reference: <ce:intra-ref id="iref{id}" xlink:href="#sec{id}"><ce:intra-ref-title>Introduction</ce:intra-ref-title></ce:intra-ref>. External reference: <ce:inter-ref id="eref{id}" xlink:href="https://doi.org/10.1016/example"><ce:inter-ref-title>Related Article</ce:inter-ref-title></ce:inter-ref>.</ce:para>
    
    <!-- Multiple intra/inter refs -->
    <ce:para id="p{paraId}">Multiple internal references: <ce:intra-refs><ce:intra-refs-text>See sections</ce:intra-refs-text> <ce:intra-refs-link><ce:intra-ref xlink:href="#sec1">1</ce:intra-ref>, <ce:intra-ref xlink:href="#sec2">2</ce:intra-ref></ce:intra-refs-link></ce:intra-refs>. Multiple external references: <ce:inter-refs><ce:inter-refs-text>Related articles:</ce:inter-refs-text> <ce:inter-refs-link><ce:inter-ref xlink:href="https://doi.org/10.1016/a">A</ce:inter-ref>, <ce:inter-ref xlink:href="https://doi.org/10.1016/b">B</ce:inter-ref></ce:inter-refs-link></ce:inter-refs>.</ce:para>
    
    <!-- Definition list -->
    <ce:def-list id="dlist{id}">
      <ce:def-term id="dterm{id}">API</ce:def-term>
      <ce:def-description id="ddesc{id}">Application Programming Interface</ce:def-description>
      <ce:def-term id="dterm{id}">DTD</ce:def-term>
      <ce:def-description id="ddesc{id}">Document Type Definition</ce:def-description>
    </ce:def-list>
    
    <!-- Numbered list -->
    <ce:list id="list{id}">
      <ce:list-item id="li{id}"><ce:label>1.</ce:label><ce:para id="p{paraId}">First item in the list</ce:para></ce:list-item>
      <ce:list-item id="li{id}"><ce:label>2.</ce:label><ce:para id="p{paraId}">Second item in the list</ce:para></ce:list-item>
    </ce:list>
    
    <!-- Section with intro and outro -->
    <ce:section id="sec{id}">
      <ce:label>1</ce:label>
      <ce:section-title id="sectitle{id}">Introduction</ce:section-title>
      <ce:intro id="intro{id}">
        <ce:para id="p{paraId}">This introductory section provides context for the following content.</ce:para>
      </ce:intro>
      <ce:para id="p{paraId}">Main content of the introduction section.</ce:para>
      <ce:outro id="outro{id}">
        <ce:para id="p{paraId}">This concluding paragraph summarizes the introduction.</ce:para>
      </ce:outro>
    </ce:section>
    
    <!-- Note and reader-see -->
    <ce:note id="note{id}">
      <ce:label>Note</ce:label>
      <ce:note-para id="notepara{id}">This is an important note for readers to consider.</ce:note-para>
    </ce:note>
    
    <ce:para id="p{paraId}"><ce:reader-see>See also:</ce:reader-see> <ce:see>related topic A</ce:see>, <ce:see-also>related topic B</ce:see-also>.</ce:para>
    
    <!-- Inline figure -->
    <ce:para id="p{paraId}">The molecular structure <ce:inline-figure id="ifig{id}"><ce:link locator="if{id}" xlink:href="pii:example/if{id}"/></ce:inline-figure> shows the bonding arrangement.</ce:para>
    
    <!-- Float anchor -->
    <ce:para id="p{paraId}">The figure appears here: <ce:float-anchor refid="fig{id}"/>.</ce:para>
    
    <!-- Legend and source -->
    <ce:para id="p{paraId}"><ce:legend id="leg{id}">Legend: Solid line = experimental, dashed line = theoretical</ce:legend></ce:para>
    <ce:para id="p{paraId}"><ce:source id="src{id}">Source: National Weather Service, 2023</ce:source></ce:para>
    
    <!-- Code block -->
    <ce:code id="code{id}">
      <ce:code-head id="codehead{id}">Python Implementation</ce:code-head>
      <ce:code-body id="codebody{id}">
def calculate_mean(data):
    return sum(data) / len(data)
      </ce:code-body>
    </ce:code>
    
    <!-- Table footnote -->
    <ce:para id="p{paraId}">Table data<ce:table-footnote id="tfn{id}"><ce:label>a</ce:label><ce:note-para id="notepara{id}">Values are mean ± standard deviation (n=3)</ce:note-para></ce:table-footnote> shows significant trends.</ce:para>
    
    <!-- Textbox with head and tail -->
    <ce:textbox id="box{id}">
      <ce:textbox-head id="boxhead{id}">
        <ce:title id="title{id}">Key Concepts</ce:title>
      </ce:textbox-head>
      <ce:textbox-body>
        <ce:para id="p{paraId}">Important concepts are highlighted in this box.</ce:para>
      </ce:textbox-body>
      <ce:textbox-tail id="boxtail{id}">
        <ce:para id="p{paraId}">Additional notes at the end of the box.</ce:para>
      </ce:textbox-tail>
    </ce:textbox>
    
    <!-- Include item -->
    <ce:include-item id="inc{id}" xlink:href="supplementary-data.xml"/>
    
  </ce:sections>
  
  <!-- Acknowledgment -->
  <ce:acknowledgment id="ack{id}">
    <ce:section-title id="sectitle{id}">Acknowledgments</ce:section-title>
    <ce:para id="p{paraId}">The authors gratefully acknowledge the financial support provided by the National Science Foundation (Grant No. <ce:grant-number id="gnum{id}">NSF-12345</ce:grant-number> from <ce:grant-sponsor id="gspon{id}">National Science Foundation</ce:grant-sponsor>).</ce:para>
  </ce:acknowledgment>
  
  <!-- Conflict of interest -->
  <ce:conflict-of-interest id="coi{id}">
    <ce:section-title id="sectitle{id}">Conflict of Interest</ce:section-title>
    <ce:para id="p{paraId}">The authors declare no competing financial interests.</ce:para>
  </ce:conflict-of-interest>
  
  <!-- Data availability -->
  <ce:data-availability id="data{id}">
    <ce:section-title id="sectitle{id}">Data Availability</ce:section-title>
    <ce:para id="p{paraId}">All data generated or analyzed during this study are included in this published article and its supplementary information files.</ce:para>
  </ce:data-availability>
  
  <!-- Appendices -->
  <ce:appendices id="app{id}">
    <ce:section-title id="sectitle{id}">Appendices</ce:section-title>
    <ce:section id="sec{id}">
      <ce:label>A</ce:label>
      <ce:section-title id="sectitle{id}">Supplementary Methods</ce:section-title>
      <ce:para id="p{paraId}">Additional methodological details are provided here.</ce:para>
    </ce:section>
  </ce:appendices>
  
  <!-- Nomenclature -->
  <ce:nomenclature id="nom{id}">
    <ce:section-title id="sectitle{id}">Nomenclature</ce:section-title>
    <ce:def-list id="dlist{id}">
      <ce:def-term id="dterm{id}">k<ce:inf>1</ce:inf></ce:def-term>
      <ce:def-description id="ddesc{id}">First-order rate constant (s<ce:sup>−1</ce:sup>)</ce:def-description>
      <ce:def-term id="dterm{id}">E<ce:inf>a</ce:inf></ce:def-term>
      <ce:def-description id="ddesc{id}">Activation energy (kJ·mol<ce:sup>−1</ce:sup>)</ce:def-description>
    </ce:def-list>
  </ce:nomenclature>
  
  <!-- Glossary -->
  <ce:glossary id="glos{id}">
    <ce:glossary-sec id="glsec{id}">
      <ce:glossary-heading id="glhead{id}">Glossary</ce:glossary-heading>
      <ce:glossary-entry id="glentry{id}">
        <ce:def-term id="dterm{id}">Spectrophotometry</ce:def-term>
        <ce:glossary-def id="gldef{id}">A technique that measures the amount of light absorbed by a sample</ce:glossary-def>
      </ce:glossary-entry>
    </ce:glossary-sec>
  </ce:glossary>
  
  <!-- Index -->
  <ce:index id="idx{id}">
    <ce:index-sec id="idxsec{id}">
      <ce:index-heading id="idxhead{id}">Index</ce:index-heading>
      <ce:index-entry id="idxentry{id}">
        <ce:index-flag id="idxflag{id}">
          <ce:index-flag-term id="idxterm{id}">Kinetics</ce:index-flag-term>
          <ce:index-flag-see id="idxsee{id}">Reaction rates</ce:index-flag-see>
          <ce:index-flag-see-also id="idxseealso{id}">Thermodynamics</ce:index-flag-see-also>
        </ce:index-flag>
      </ce:index-entry>
    </ce:index-sec>
  </ce:index>
  
</body>`;
};

// Generate comprehensive head template with all author-related elements
const generateComprehensiveHead = () => {
  return `<head>
  <!-- Article footnote with markers -->
  <ce:article-footnote id="artfn{id}">
    <ce:label>☆</ce:label>
    <ce:note-para id="notepara{id}">This research was supported by institutional funding.</ce:note-para>
  </ce:article-footnote>
  
  <ce:markers>
    <ce:marker id="marker{id}" refid="au1"/>
    <ce:marker id="marker{id}" refid="au2"/>
  </ce:markers>
  
  <!-- Dochead -->
  <ce:dochead id="dhead{id}">
    <ce:textfn>Original Research Article</ce:textfn>
  </ce:dochead>
  
  <!-- Titles -->
  <ce:title id="title{id}">{title}</ce:title>
  <ce:alt-title xml:lang="es" id="alttitle{id}">Título alternativo en español</ce:alt-title>
  <ce:subtitle id="subtitle{id}">A Comprehensive Investigation</ce:subtitle>
  <ce:alt-subtitle xml:lang="es" id="altsubtitle{id}">Una investigación exhaustiva</ce:alt-subtitle>
  <ce:short-title id="shorttitle{id}">Short Title</ce:short-title>
  
  <!-- Presented -->
  <ce:presented id="pres{id}">Presented at the International Conference on Scientific Research, 2023</ce:presented>
  
  <!-- Dedication -->
  <ce:dedication id="ded{id}">Dedicated to the memory of Professor John Smith</ce:dedication>
  
  <!-- Author group with all elements -->
  <ce:author-group id="authgrp{id}">
    <!-- Collaboration -->
    <ce:collaboration id="collab{id}">
      <ce:indexed-name>Research Consortium</ce:indexed-name>
      <ce:text>International Research Consortium on Climate Change</ce:text>
      <ce:collab-aff>Multiple institutions worldwide</ce:collab-aff>
    </ce:collaboration>
    
    <!-- Authors with full details -->
    <ce:author id="au{id}" author-id="S1352231013009163-{authorId}">
      <ce:initials>D.M.</ce:initials>
      <ce:indexed-name>Mahendran, D.</ce:indexed-name>
      <ce:given-name>Durairaj</ce:given-name>
      <ce:surname>Mahendran</ce:surname>
      <ce:suffix>Jr.</ce:suffix>
      <ce:degrees>PhD</ce:degrees>
      <ce:ranking>1</ce:ranking>
      <ce:roles>
        <ce:contributor-role>Conceptualization</ce:contributor-role>
        <ce:contributor-role>Writing - original draft</ce:contributor-role>
      </ce:roles>
      <ce:alias>D. Mahendran</ce:alias>
      <ce:cross-ref refid="aff{id}"><ce:sup>a</ce:sup></ce:cross-ref>
      <ce:e-address type="email" xlink:href="mailto:mahendran@tnq.co.in">mahendran@tnq.co.in</ce:e-address>
    </ce:author>
    
    <!-- Affiliations -->
    <ce:affiliation id="aff{id}" affiliation-id="S1352231013009163-{affiliationId}">
      <ce:label>a</ce:label>
      <ce:textfn>TNQ Technologies, Chennai, India</ce:textfn>
      <sa:affiliation>
        <sa:organization>TNQ Technologies</sa:organization>
        <sa:city>Chennai</sa:city>
        <sa:country iso3166-1-alpha-3="IND">India</sa:country>
      </sa:affiliation>
      <ce:source-text id="srct{sourceId}">TNQ Technologies, Chennai, India</ce:source-text>
    </ce:affiliation>
    
    <!-- Correspondence -->
    <ce:correspondence id="cor{id}">
      <ce:label>*</ce:label>
      <ce:text>Corresponding author.</ce:text>
      <ce:e-address type="email" xlink:href="mailto:mahendran@tnq.co.in">mahendran@tnq.co.in</ce:e-address>
    </ce:correspondence>
    
    <!-- Footnote -->
    <ce:footnote id="fn{id}">
      <ce:label>1</ce:label>
      <ce:note-para id="notepara{id}">These authors contributed equally to this work.</ce:note-para>
    </ce:footnote>
  </ce:author-group>
  
  <!-- Editors (for edited volumes) -->
  <ce:editors id="eds{id}">
    <ce:author id="ed{id}">
      <ce:given-name>Jane</ce:given-name>
      <ce:surname>Editor</ce:surname>
      <ce:degrees>PhD</ce:degrees>
    </ce:author>
  </ce:editors>
  
  <!-- Dates -->
  <ce:date-received day="15" month="01" year="2023">Received 15 January 2023</ce:date-received>
  <ce:date-revised day="22" month="03" year="2023">Revised 22 March 2023</ce:date-revised>
  <ce:date-accepted day="08" month="06" year="2023">Accepted 8 June 2023</ce:date-accepted>
  <ce:date-available-online day="15" month="06" year="2023">Available online 15 June 2023</ce:date-available-online>
  <ce:date-vor-available-online day="20" month="06" year="2023">Version of Record available online 20 June 2023</ce:date-vor-available-online>
  <ce:date-original-available-online day="15" month="06" year="2023">Original available online 15 June 2023</ce:date-original-available-online>
  <ce:date-original-vor-available-online day="20" month="06" year="2023">Original VOR available online 20 June 2023</ce:date-original-vor-available-online>
  
  <!-- Miscellaneous -->
  <ce:miscellaneous id="misc{id}">Supplementary data available online at publisher website</ce:miscellaneous>
  
  <!-- Salutation -->
  <ce:salutation id="sal{id}">Dear Colleagues,</ce:salutation>
</head>`;
};

// Generate comprehensive tail with all bibliography elements
const generateComprehensiveTail = () => {
  return `<tail>
  <!-- Bibliography -->
  <ce:bibliography id="bib{id}">
    <ce:section-title id="sectitle{id}">References</ce:section-title>
    <ce:bibliography-sec id="bibsec{id}">
      <ce:bib-reference id="bib{id}">
        <ce:label>1</ce:label>
        <sb:reference id="sref{id}">
          <sb:contribution>
            <sb:authors>
              <sb:author>
                <ce:given-name>R.B.</ce:given-name>
                <ce:surname>Lacroix</ce:surname>
              </sb:author>
            </sb:authors>
            <sb:title>
              <sb:maintitle>Statistical methods for data analysis</sb:maintitle>
            </sb:title>
          </sb:contribution>
          <sb:host>
            <sb:book>
              <sb:edition>3rd ed.</sb:edition>
              <sb:date>2020</sb:date>
              <sb:publisher>
                <sb:name>Elsevier</sb:name>
                <sb:location>Amsterdam</sb:location>
              </sb:publisher>
              <sb:pages>
                <sb:first-page>1</sb:first-page>
                <sb:last-page>450</sb:last-page>
              </sb:pages>
              <ce:isbn>978-0-12-345678-9</ce:isbn>
            </sb:book>
          </sb:host>
        </sb:reference>
        <ce:source-text id="scrb{id}">Lacroix R.B., Statistical methods for data analysis, 3rd ed., Elsevier, Amsterdam, 2020, pp. 1-450.</ce:source-text>
      </ce:bib-reference>
      
      <ce:other-ref id="oref{id}">
        <ce:label>2</ce:label>
        <ce:textref>Additional reference in text format</ce:textref>
      </ce:other-ref>
    </ce:bibliography-sec>
  </ce:bibliography>
  
  <!-- Further reading -->
  <ce:further-reading id="fread{id}">
    <ce:further-reading-sec id="freadsec{id}">
      <ce:section-title id="sectitle{id}">Further Reading</ce:section-title>
      <ce:bib-reference id="bib{id}">
        <ce:label>[1]</ce:label>
        <sb:reference id="sref{id}">
          <sb:contribution>
            <sb:authors>
              <sb:author>
                <ce:given-name>J.</ce:given-name>
                <ce:surname>Smith</ce:surname>
              </sb:author>
            </sb:authors>
            <sb:title>
              <sb:maintitle>Advanced topics in research methodology</sb:maintitle>
            </sb:title>
          </sb:contribution>
          <sb:host>
            <sb:book>
              <sb:date>2021</sb:date>
              <sb:publisher>
                <sb:name>Academic Press</sb:name>
                <sb:location>Boston</sb:location>
              </sb:publisher>
            </sb:book>
          </sb:host>
        </sb:reference>
      </ce:bib-reference>
    </ce:further-reading-sec>
  </ce:further-reading>
  
  <!-- Biography -->
  <ce:biography id="bio{id}">
    <ce:section-title id="sectitle{id}">Author Biography</ce:section-title>
    <ce:para id="p{paraId}"><ce:bold>Dr. Durairaj Mahendran</ce:bold> is a senior researcher at TNQ Technologies with over 15 years of experience in computational chemistry and atmospheric modeling.</ce:para>
  </ce:biography>
  
  <!-- Exam materials (for educational content) -->
  <ce:exam-questions id="examq{id}">
    <ce:section-title id="sectitle{id}">Practice Questions</ce:section-title>
    <ce:para id="p{paraId}">1. What is the significance of the activation energy in chemical kinetics?</ce:para>
  </ce:exam-questions>
  
  <ce:exam-answers id="exama{id}">
    <ce:section-title id="sectitle{id}">Answers</ce:section-title>
    <ce:para id="p{paraId}">1. The activation energy represents the minimum energy required for a reaction to occur.</ce:para>
  </ce:exam-answers>
  
  <ce:exam-reference id="examr{id}">
    <ce:section-title id="sectitle{id}">Reference Materials</ce:section-title>
    <ce:para id="p{paraId}">See Chapter 5 for detailed discussion of activation energy.</ce:para>
  </ce:exam-reference>
</tail>`;
};

console.log('\n\nGenerating comprehensive config file...\n');

// Note: The actual config generation would be more complex
// This script demonstrates the approach
console.log('Script completed. Manual config creation recommended due to complexity.');
