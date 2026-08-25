# Google Sheets Integration Setup

This guide explains how to set up Google Sheets API integration for coverage tracking.

## Prerequisites

- Google Cloud Platform account
- Node.js installed
- googleapis package (already included in dependencies)

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Note your project ID

## Step 2: Enable Google Sheets API

1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Google Sheets API"
3. Click "Enable"

## Step 3: Create Service Account

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "Service Account"
3. Fill in the service account details:
   - Name: `dtd-coverage-tracker`
   - Description: `Service account for DTD element coverage tracking`
4. Click "Create and Continue"
5. Grant the service account the "Editor" role
6. Click "Done"

## Step 4: Create Service Account Key

1. In the "Credentials" page, find your service account
2. Click on the service account email
3. Go to the "Keys" tab
4. Click "Add Key" > "Create new key"
5. Select "JSON" format
6. Click "Create"
7. Save the downloaded JSON file as `credentials.json` in the project root
   - **IMPORTANT**: Add `credentials.json` to `.gitignore` to avoid committing sensitive data

## Step 5: Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com/)
2. Create a new spreadsheet
3. Name it "DTD Coverage Tracking" (or any name you prefer)
4. Copy the spreadsheet ID from the URL:
   - URL format: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
   - Example: If URL is `https://docs.google.com/spreadsheets/d/1ABC...XYZ/edit`
   - Then SPREADSHEET_ID is `1ABC...XYZ`

## Step 6: Share Sheet with Service Account

1. In your Google Sheet, click "Share"
2. Add the service account email (found in credentials.json as `client_email`)
3. Grant "Editor" permissions
4. Click "Send"

## Step 7: Test the Integration

Run the coverage tracking command:

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/*.xml \
  --credentials credentials.json \
  --spreadsheet YOUR_SPREADSHEET_ID \
  --customer Elsevier
```

## Credentials File Format

Your `credentials.json` should look like this:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "key-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "dtd-coverage-tracker@your-project.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

## Usage Examples

### Track coverage for a single DTD

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/art570-test-1.xml \
  --credentials credentials.json \
  --spreadsheet 1ABC...XYZ
```

### Track coverage for multiple XML files

```bash
node src/unified-cli.js track-coverage \
  schemas/art570-schema.json \
  output/art570/art570-test-1.xml output/art570/art570-test-2.xml output/art570/art570-test-3.xml \
  --credentials credentials.json \
  --spreadsheet 1ABC...XYZ \
  --customer Elsevier
```

### Track coverage for all DTDs

```bash
# Art570
node src/unified-cli.js track-coverage schemas/art570-schema.json output/art570/*.xml --credentials credentials.json --spreadsheet 1ABC...XYZ --customer Elsevier

# Book570
node src/unified-cli.js track-coverage schemas/book570-schema.json output/book570/*.xml --credentials credentials.json --spreadsheet 1ABC...XYZ --customer Elsevier

# SI570
node src/unified-cli.js track-coverage schemas/si570-schema.json output/si570/*.xml --credentials credentials.json --spreadsheet 1ABC...XYZ --customer Elsevier

# ACS Journal
node src/unified-cli.js track-coverage schemas/ACSJournal-v103-schema.json output/ACSJournal/*.xml --credentials credentials.json --spreadsheet 1ABC...XYZ --customer ACS

# ACS Issue TOC
node src/unified-cli.js track-coverage schemas/ACSIssueToc-v100-schema.json output/ACSIssueToc/*.xml --credentials credentials.json --spreadsheet 1ABC...XYZ --customer ACS
```

## Sheet Structure

The Google Sheet will have the following structure:

| Element Name | art570 | book570 | si570 | ACSJournal-v103 | ACSIssueToc-v100 |
|--------------|--------|---------|-------|-----------------|------------------|
| ce:abstract  | ✓      | ✓       | ✓     |                 |                  |
| ce:author    | ✓      | ✓       | ✓     |                 |                  |
| ...          | ...    | ...     | ...   | ...             | ...              |

- Column A: Element names (sorted alphabetically)
- Columns B+: DTD names with coverage indicators (✓ = covered, empty = not covered)

## Troubleshooting

### Error: "The caller does not have permission"

- Make sure you've shared the spreadsheet with the service account email
- Check that the service account has "Editor" permissions

### Error: "Credentials file not found"

- Verify the path to `credentials.json` is correct
- Use absolute path if relative path doesn't work

### Error: "Invalid spreadsheet ID"

- Double-check the spreadsheet ID from the URL
- Make sure you're using the ID, not the full URL

### Error: "API not enabled"

- Go to Google Cloud Console
- Enable the Google Sheets API for your project

## Security Best Practices

1. **Never commit credentials.json to version control**
   - Add to `.gitignore`
   - Use environment variables in production

2. **Limit service account permissions**
   - Only grant necessary permissions
   - Use separate service accounts for different environments

3. **Rotate keys regularly**
   - Create new keys periodically
   - Delete old keys after rotation

4. **Monitor API usage**
   - Check Google Cloud Console for unusual activity
   - Set up billing alerts

## Alternative: OAuth 2.0 User Authentication

For personal use, you can also use OAuth 2.0 instead of service accounts:

1. Create OAuth 2.0 credentials in Google Cloud Console
2. Download the client configuration
3. Modify the CoverageTracker to use OAuth flow
4. This requires user interaction for initial authentication

Service accounts are recommended for automated workflows.
