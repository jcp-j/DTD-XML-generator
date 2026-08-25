#!/usr/bin/env node

/**
 * Batch Process All DTDs
 * 
 * This script automates the complete workflow for all TNQ customer DTDs:
 * 1. Parse DTDs
 * 2. Generate configs
 * 3. Generate XML files
 * 4. Validate XML files
 * 5. Track coverage (optional - requires Google Sheets setup)
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const DTD_CONFIGS = [
  {
    name: 'art570',
    customer: 'Elsevier',
    dtdPath: '../Elseveir-DTD/art570/art570.dtd',
    configFile: 'configs/art570-config-comprehensive.yml', // Use comprehensive config
    xmlCount: 5
  },
  {
    name: 'book570',
    customer: 'Elsevier',
    dtdPath: '../Elseveir-DTD/book570/b