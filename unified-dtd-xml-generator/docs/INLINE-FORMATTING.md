# Inline Formatting Elements

The XML generator now includes inline formatting elements from the entity files in the generated content.

## Supported Inline Elements

The following inline formatting elements are now included in the generated XML:

### Text Styling
- **`<ce:bold>`** - Bold text
- **`<ce:italic>`** - Italic text
- **`<ce:underline>`** - Underlined text
- **`<ce:monospace>`** - Monospace/code text
- **`<ce:small-caps>`** - Small capitals text
- **`<ce:sans-serif>`** - Sans-serif text (available but not currently used)
- **`<ce:cross-out>`** - Strikethrough text (available but not currently used)

### Superscript and Subscript
- **`<ce:sup>`** - Superscript (used for exponents, degrees, chemical notation)
- **`<ce:inf>`** - Subscript (used for indices, chemical formulas)

## Where They Appear

These inline elements are now integrated into:

1. **Abstract Section** (`ce:abstract`)
   - Bold for emphasis on key findings
   - Italic for technical terms
   - Underline for important parameters
   - Superscript for scientific notation (10⁵, 10⁻³, etc.)
   - Degree symbols (25°C)

2. **Body Section** (`body`)
   - Bold for primary objectives and key terms
   - Italic for technical terminology
   - Underline for quantitative approaches
   - Superscript for exponents and units (10⁻³, °C, s⁻¹)
   - Subscript for indices (k₁)
   - Monospace for statistical analysis
   - Small-caps for protocols and standards

3. **Textbox Section** (`ce:textbox`)
   - Bold for advanced methods
   - Italic for assay types
   - Underline for specific techniques
   - Superscript for concentration units (mL⁻¹, °C)

## Examples

### Scientific Notation
```xml
<ce:para>The concentration was measured at 10<ce:sup>−3</ce:sup> mol/L</ce:para>
```

### Temperature
```xml
<ce:para>Temperature at 25<ce:sup>°</ce:sup>C</ce:para>
```

### Chemical Notation
```xml
<ce:para>The reaction rate constant k<ce:inf>1</ce:inf> was determined to be 2.5 × 10<ce:sup>−4</ce:sup> s<ce:sup>−1</ce:sup></ce:para>
```

### Emphasis
```xml
<ce:para>The <ce:bold>primary objective</ce:bold> of this research is to investigate the <ce:italic>fundamental mechanisms</ce:italic></ce:para>
```

### Statistical Data
```xml
<ce:para><ce:monospace>Statistical analysis</ce:monospace> revealed significant correlations (p &lt; 0.05)</ce:para>
```

## Configuration

The inline formatting is defined in the config file (`configs/art570-config-full.yml`) within the template strings for:
- `optional.ce:abstract.content.template`
- `optional.body.content.template`
- `mandatory.ce:floats.content.ce:textbox.template`

You can customize the usage of these elements by editing the templates in the configuration file.

## Entity File Sources

These elements are defined in the Elsevier entity files:
- `Elseveir-DTD/cep170/common170.ent` - Contains definitions for ce:bold, ce:italic, ce:sup, ce:inf, ce:underline, ce:monospace, ce:small-caps, ce:sans-serif, ce:cross-out

The DTD parser automatically includes these elements when parsing the DTD files.
