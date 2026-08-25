<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html>
      <head>
        <title>XML Viewer</title>
        <meta charset="UTF-8"/>
        <style>
          body { 
            font-family: 'Courier New', monospace; 
            background: #f5f5f5; 
            margin: 0;
            padding: 10px;
          }
          .root { 
            background: white;
            padding: 10px;
            border: 1px solid #ddd;
          }
          .element { 
            margin-left: 20px; 
            margin-bottom: 2px;
            background: #fafafa;
            padding: 3px 5px;
            border-left: 2px solid #ccc;
          }
          .tag-start { 
            color: #0000cd; 
            font-weight: bold;
          }
          .tag-end { 
            color: #0000cd; 
            font-weight: bold;
          }
          .attr-name { 
            color: #dc143c; 
            font-weight: bold;
          }
          .attr-value { 
            color: #008000; 
          }
          .text { 
            color: #333333; 
            white-space: pre-wrap;
          }
        </style>
      </head>
      <body>
        <div class="root">
          <xsl:apply-templates select="*"/>
        </div>
      </body>
    </html>
  </xsl:template>

  <!-- Match any element -->
  <xsl:template match="*">
    <div class="element">
      <span class="tag-start">&lt;<xsl:value-of select="name()"/></span>
      
      <!-- Output all attributes -->
      <xsl:for-each select="@*">
        <span class="attr-name">
          <xsl:text> </xsl:text>
          <xsl:value-of select="name()"/>
        </span>
        <span class="attr-value">="<xsl:value-of select="."/>"</span>
      </xsl:for-each>
      
      <!-- Check if element has children or text -->
      <xsl:choose>
        <xsl:when test="node()">
          <span class="tag-start">&gt;</span>
          
          <!-- Process child nodes -->
          <xsl:apply-templates select="*|text()[normalize-space()]"/>
          
          <!-- Closing tag -->
          <div class="element" style="margin-left: 0;">
            <span class="tag-end">&lt;/<xsl:value-of select="name()"/>&gt;</span>
          </div>
        </xsl:when>
        <xsl:otherwise>
          <span class="tag-end"> /&gt;</span>
        </xsl:otherwise>
      </xsl:choose>
    </div>
  </xsl:template>

  <!-- Match text nodes with content -->
  <xsl:template match="text()[normalize-space()]">
    <div class="element" style="margin-left: 0; background: #f0f0f0; border: none;">
      <span class="text"><xsl:value-of select="."/></span>
    </div>
  </xsl:template>

  <!-- Ignore empty text nodes -->
  <xsl:template match="text()[not(normalize-space())]"/>

</xsl:stylesheet>

