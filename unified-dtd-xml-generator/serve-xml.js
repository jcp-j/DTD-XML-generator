#!/usr/bin/env node

/**
 * Simple HTTP server to serve XML files with proper browser rendering
 * Run: node serve-xml.js
 * Then open: http://localhost:3000/output/art570/art570-test-1.xml
 */

import http from 'http';
import path from 'path';
import fs from 'fs';
import url from 'url';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ROOT_DIR = __dirname;

const server = http.createServer((req, res) => {
  // Parse the URL
  const parsedUrl = url.parse(req.url, true);
  let pathname = parsedUrl.pathname;

  // Remove leading slash and resolve relative path
  if (pathname === '/') {
    pathname = '/index.html';
  }

  const filePath = path.join(ROOT_DIR, pathname);

  // Prevent directory traversal
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  // Try to read the file
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // File not found - show directory listing
        fs.readdir(path.dirname(filePath), (err, files) => {
          if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain' });
            res.end('Error reading directory');
            return;
          }

          const dirPath = pathname === '/index.html' ? '/' : pathname;
          const items = files
            .filter(f => !f.startsWith('.'))
            .map(f => {
              const fullPath = path.join(path.dirname(filePath), f);
              const isDir = fs.statSync(fullPath).isDirectory();
              const link = path.join(dirPath, f).replace(/\\/g, '/');
              return `<li><a href="${link}${isDir ? '/' : ''}">${f}${isDir ? '/' : ''}</a></li>`;
            })
            .join('\n');

          const html = `
            <!DOCTYPE html>
            <html>
            <head>
              <title>XML Files</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
                .container { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
                h1 { color: #333; }
                ul { list-style: none; padding: 0; }
                li { padding: 10px; margin: 5px 0; background: #f9f9f9; border-left: 3px solid #3498db; }
                a { color: #3498db; text-decoration: none; font-weight: bold; }
                a:hover { text-decoration: underline; }
                .info { background: #ecf0f1; padding: 15px; border-radius: 4px; margin-top: 20px; font-size: 12px; }
              </style>
            </head>
            <body>
              <div class="container">
                <h1>📁 XML Files Directory</h1>
                <p>Click on any .xml file to view</p>
                <ul>
                  ${items}
                </ul>
                <div class="info">
                  <strong>Server:</strong> http://localhost:${PORT}
                  <br/>
                  <strong>XML files:</strong> output/art570, output/book570, output/si570
                </div>
              </div>
            </body>
            </html>
          `;

          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(html);
        });
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Server Error');
      }
      return;
    }

    // Determine content type
    let contentType = 'application/octet-stream';
    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.xml') {
      contentType = 'application/xml; charset=utf-8';
    } else if (ext === '.html') {
      contentType = 'text/html; charset=utf-8';
    } else if (ext === '.json') {
      contentType = 'application/json; charset=utf-8';
    } else if (ext === '.csv') {
      contentType = 'text/csv; charset=utf-8';
    } else if (ext === '.txt') {
      contentType = 'text/plain; charset=utf-8';
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log('\n' + '═'.repeat(60));
  console.log('✅ XML SERVER RUNNING');
  console.log('═'.repeat(60));
  console.log(`\n📍 Server: http://localhost:${PORT}`);
  console.log('\n📂 Available XML Files:\n');
  console.log('   art570 (242 elements):');
  console.log(`     → http://localhost:${PORT}/output/art570/art570-test-1.xml`);
  console.log('\n   book570 (256 elements):');
  console.log(`     → http://localhost:${PORT}/output/book570/book570-test-1.xml`);
  console.log(`     → http://localhost:${PORT}/output/book570/book570-test-2.xml`);
  console.log(`     → http://localhost:${PORT}/output/book570/book570-test-3.xml`);
  console.log(`     → http://localhost:${PORT}/output/book570/book570-test-4.xml`);
  console.log(`     → http://localhost:${PORT}/output/book570/book570-test-5.xml`);
  console.log('\n   si570 (255 elements):');
  console.log(`     → http://localhost:${PORT}/output/si570/si570-test-1.xml`);
  console.log('\n💡 Tips:');
  console.log('   • Open links above in your browser');
  console.log('   • Firefox shows best tree structure');
  console.log('   • All elements visible with 100% coverage');
  console.log('   • Press Ctrl+C to stop server\n');
  console.log('═'.repeat(60) + '\n');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
    console.error('   Try: node serve-xml.js --port 3001');
  } else {
    console.error(`Server error: ${err.message}`);
  }
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Server stopped\n');
  process.exit(0);
});

