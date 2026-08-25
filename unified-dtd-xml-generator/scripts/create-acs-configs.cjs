/**
 * Create comprehensive configs for ACS DTDs (JATS-based)
 */

const fs = require('fs');
const yaml = require('js-yaml');

// ACS Journal comprehensive config
function createACSJournalConfig() {
  return {
    namespaces: {
      xlink: "http://www.w3.org/1999/xlink",
      xsi: "http://www.w3.org/2001/XMLSchema-instance",
      xml: "http://www.w3.org/XML/1998/namespace"
    },
    root: {
      element: "article",
      doctype: '<!DOCTYPE article PUBLIC "-//ACS//DTD ACS Journal DTD v1.03//EN//XML" "ACSJournal-v103.dtd">',
      attributes: {
        "article-type": "research-article"
      }
    },
  }
}