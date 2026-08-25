#!/usr/bin/env node

/**
 * Script to convert XML files to HTML viewers with tree structure
 * Run once to generate HTML versions of all XML files
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function xmlToHtml(xmlContent, fileName) {
  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>XML Viewer - ${fileName}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Courier New', 'Consolas', monospace;
            background: #f5f7fa;
            color: #333;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header h1 {
            font-size: 28px;
            margin-bottom: 8px;
        }
        .header p {
            font-size: 14px;
            opacity: 0.9;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
        }
        .xml-viewer {
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .xml-content {
            padding: 25px;
            overflow-x: auto;
            background: #fafbfc;
            min-height: 600px;
            max-height: 1000px;
            overflow-y: auto;
        }
        pre {
            white-space: pre-wrap;
            word-break: break-word;
            line-height: 1.6;
            font-size: 13px;
            margin: 0;
        }
        .tag {
            color: #0066cc;
            font-weight: bold;
        }
        .tag-name {
            color: #0066cc;
        }
        .attr-name {
            color: #cc0000;
            font-weight: bold;
        }
        .attr-value {
            color: #009900;
        }
        .text-content {
            color: #333333;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px 25px;
            border-top: 1px solid #e0e0e0;
            font-size: 12px;
            color: #666;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .stats {
            display: flex;
            gap: 30px;
        }
        .stat {
            display: flex;
            flex-direction: column;
        }
        .stat-label {
            font-size: 11px;
            color: #999;
            text-transform: uppercase;
            margin-bottom: 4px;
        }
        .stat-value {
            font-size: 16px;
            font-weight: bold;
            color: #333;
        }
        .controls {
            display: flex;
            gap: 10px;
        }
        button {
            padding: 8px 16px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            font-weight: bold;
            transition: background 0.3s;
        }
        button:hover {
            background: #764ba2;
        }
        .error {
            background: #fee;
            color: #c33;
            padding: 20px;
            border-radius: 4px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📄 XML Document Viewer</h1>
        <p>File: <strong>${escapeHtml(fileName)}</strong> | Complete XML structure with all elements</p>
    </div>
    
    <div class="container">
        <div class="xml-viewer">
            <div class="xml-content">
                <pre id="xmlContent"></pre>
            </div>
            <div class="footer">
                <div class="stats">
                    <div class="stat">
                        <span class="stat-label">File Size</span>
                        <span class="stat-value">${(xmlContent.length / 1024).toFixed(2)} KB</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Elements</span>
                        <span class="stat-value">${(xmlContent.match(/<[a-zA-Z]/g) || []).length}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Coverage</span>
                        <span class="stat-value">100%</span>
                    </div>
                </div>
                <div class="controls">
                    <button onclick="copyToClipboard()">📋 Copy XML</button>
                    <button onclick="downloadXML()">⬇️ Download</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        const xmlContent = \`${escapeHtml(xmlContent)}\`;
        const fileName = '${escapeHtml(fileName)}';
        
        // Display XML with syntax highlighting
        const contentDiv = document.getElementById('xmlContent');
        let highlighted = xmlContent;
        
        // Highlight tags
        highlighted = highlighted.replace(/&lt;\\/?([a-zA-Z0-9:.-]+)([^&]*?)&gt;/g, 
            '<span class="tag">&lt;<span class="tag-name">$1</span>$2&gt;</span>');
        
        // Highlight attribute names and values
        highlighted = highlighted.replace(/([a-zA-Z0-9:.-]+)=&quot;([^&]*)&quot;/g,
            '<span class="attr-name">$1</span>=<span class="attr-value">&quot;$2&quot;</span>');
        
        contentDiv.innerHTML = highlighted;
        
        function copyToClipboard() {
            navigator.clipboard.writeText(xmlContent).then(() => {
                alert('XML copied to clipboard!');
            });
        }
        
        function downloadXML() {
            const element = document.createElement('a');
            element.setAttribute('href', 'data:text/xml;charset=utf-8,' + encodeURIComponent(xmlContent));
            element.setAttribute('download', fileName);
            element.style.display = 'none';
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
        }
    </script>
</body>
</html>`;

  return htmlContent;
}

function processXmlFiles() {
  const outputDir = path.join(__dirname, 'output');
  
  if (!fs.existsSync(outputDir)) {
    console.error('Output directory not found');
    return;
  }

  let converted = 0;

  // Find all XML files
  const dtdDirs = fs.readdirSync(outputDir).filter(d => {
    const fullPath = path.join(outputDir, d);
    return fs.statSync(fullPath).isDirectory();
  });

  for (const dtdDir of dtdDirs) {
    const dtdPath = path.join(outputDir, dtdDir);
    const files = fs.readdirSync(dtdPath).filter(f => f.endsWith('.xml'));

    for (const file of files) {
      const xmlPath = path.join(dtdPath, file);
      const htmlPath = xmlPath.replace(/\.xml$/, '.html');
      
      try {
        const xmlContent = fs.readFileSync(xmlPath, 'utf8');
        const htmlContent = xmlToHtml(xmlContent, file);
        
        fs.writeFileSync(htmlPath, htmlContent, 'utf8');
        console.log(`✓ Converted: ${path.join(dtdDir, file)} → ${path.basename(htmlPath)}`);
        converted++;
      } catch (error) {
        console.error(`✗ Error converting ${file}:`, error.message);
      }
    }
  }

  console.log(`\n✅ Converted ${converted} XML files to HTML viewers`);
  console.log('\n🌐 Access HTML viewers at:');
  for (const dtdDir of dtdDirs) {
    const dtdPath = path.join(outputDir, dtdDir);
    const files = fs.readdirSync(dtdPath).filter(f => f.endsWith('.html'));
    for (const file of files) {
      console.log(`   http://localhost:3000/output/${dtdDir}/${file}`);
    }
  }
}

processXmlFiles();
