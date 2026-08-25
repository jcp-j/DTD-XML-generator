# Element Coverage Analysis

## Summary

- **Total ce: elements in schema**: 173
- **Currently used in generated XML**: 44
- **Coverage**: 25.4%

## Currently Used Elements (44)

✅ ce:abstract
✅ ce:abstract-sec
✅ ce:affiliation
✅ ce:alt-text
✅ ce:article-number
✅ ce:author
✅ ce:author-group
✅ ce:bib-reference
✅ ce:bibliography
✅ ce:bibliography-sec
✅ ce:bold
✅ ce:caption
✅ ce:copyright
✅ ce:cross-ref
✅ ce:degrees
✅ ce:document-thread
✅ ce:doi
✅ ce:e-address
✅ ce:figure
✅ ce:floats
✅ ce:given-name
✅ ce:inf (subscript)
✅ ce:italic
✅ ce:keyword
✅ ce:keywords
✅ ce:label
✅ ce:link
✅ ce:monospace
✅ ce:para
✅ ce:pii
✅ ce:section
✅ ce:section-title
✅ ce:sections
✅ ce:simple-para
✅ ce:small-caps
✅ ce:source-text
✅ ce:sup (superscript)
✅ ce:surname
✅ ce:table
✅ ce:text
✅ ce:textbox
✅ ce:textbox-body
✅ ce:textfn
✅ ce:title
✅ ce:underline

## High-Priority Missing Elements

These are commonly used elements that should be added:

### Text Formatting
- ❌ ce:cross-out (strikethrough)
- ❌ ce:sans-serif
- ❌ ce:color
- ❌ ce:br (line break)
- ❌ ce:hsp (horizontal space)
- ❌ ce:vsp (vertical space)
- ❌ ce:glyph (special characters)

### Document Structure
- ❌ ce:acknowledgment
- ❌ ce:conflict-of-interest
- ❌ ce:appendices
- ❌ ce:nomenclature
- ❌ ce:salutation
- ❌ ce:biography
- ❌ ce:further-reading

### Lists
- ❌ ce:list
- ❌ ce:list-item
- ❌ ce:def-list
- ❌ ce:def-term
- ❌ ce:def-description

### Display Elements
- ❌ ce:display
- ❌ ce:displayed-quote
- ❌ ce:enunciation

### Formulas and Chemistry
- ❌ ce:formula
- ❌ ce:chem
- ❌ ce:compound-formula
- ❌ ce:compound-name

### Cross-References
- ❌ ce:cross-refs (multiple cross-references)
- ❌ ce:intra-ref
- ❌ ce:inter-ref
- ❌ ce:anchor

### Metadata
- ❌ ce:date-received
- ❌ ce:date-revised
- ❌ ce:date-accepted
- ❌ ce:date-available-online
- ❌ ce:stereochem
- ❌ ce:data-availability
- ❌ ce:miscellaneous

### Author Information
- ❌ ce:correspondence
- ❌ ce:footnote
- ❌ ce:initials
- ❌ ce:indexed-name
- ❌ ce:ranking
- ❌ ce:roles
- ❌ ce:contributor-role
- ❌ ce:alias

### Grants and Funding
- ❌ ce:grant-sponsor
- ❌ ce:grant-number

### Examination
- ❌ ce:exam-questions
- ❌ ce:exam-answers
- ❌ ce:exam-reference

## Medium-Priority Missing Elements

### Alternative Content
- ❌ ce:alt-title
- ❌ ce:alt-subtitle
- ❌ ce:short-title
- ❌ ce:alt-name

### Document Head
- ❌ ce:dochead
- ❌ ce:markers
- ❌ ce:marker
- ❌ ce:article-footnote
- ❌ ce:presented
- ❌ ce:dedication

### Multimedia
- ❌ ce:inline-figure
- ❌ ce:e-component
- ❌ ce:alt-e-component

### Other
- ❌ ce:edition
- ❌ ce:imprint
- ❌ ce:isbn
- ❌ ce:issn
- ❌ ce:preprint
- ❌ ce:associated-resource

## Low-Priority Missing Elements

These are specialized or rarely used elements:

- ❌ ce:collaboration
- ❌ ce:collab-aff
- ❌ ce:editors
- ❌ ce:doctopics
- ❌ ce:doctopic
- ❌ ce:refers-to-document
- ❌ ce:copyright-line
- ❌ ce:code
- ❌ ce:code-head
- ❌ ce:code-body
- ❌ ce:note-para
- ❌ ce:intro
- ❌ ce:outro
- ❌ ce:float-anchor
- ❌ ce:source

## Recommendations

To improve coverage, prioritize adding:

1. **Lists** (ce:list, ce:list-item) - Very common in scientific articles
2. **Formulas** (ce:formula) - Essential for scientific content
3. **Cross-references** (ce:cross-refs, ce:intra-ref) - Important for navigation
4. **Acknowledgments** (ce:acknowledgment) - Standard in research articles
5. **Dates** (ce:date-received, ce:date-revised, ce:date-accepted) - Metadata
6. **Additional text formatting** (ce:cross-out, ce:sans-serif, ce:br)
7. **Display elements** (ce:displayed-quote, ce:enunciation)

## Current Coverage by Category

| Category | Used | Total | Coverage |
|----------|------|-------|----------|
| Text Formatting | 7 | 12 | 58% |
| Document Structure | 8 | 20 | 40% |
| Author/Affiliation | 7 | 15 | 47% |
| Bibliography | 4 | 8 | 50% |
| Figures/Tables | 7 | 15 | 47% |
| Metadata | 5 | 25 | 20% |
| Lists | 0 | 6 | 0% |
| Formulas | 0 | 8 | 0% |
| Cross-references | 1 | 8 | 13% |

## Next Steps

1. Add list elements to body sections
2. Add formula elements with MathML
3. Add acknowledgment and conflict-of-interest sections
4. Add date metadata to head section
5. Add more cross-references between sections
6. Add displayed-quote elements
7. Add line breaks (ce:br) in appropriate places
