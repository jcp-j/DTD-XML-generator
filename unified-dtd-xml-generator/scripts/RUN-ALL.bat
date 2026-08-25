@echo off
REM Complete workflow: Parse DTDs, Generate XML, Track Coverage

echo ========================================
echo Complete DTD XML Generator Workflow
echo ========================================
echo.
echo This script will:
echo 1. Parse all DTD files
echo 2. Generate XML files for all DTDs
echo 3. Track coverage and create CSV report
echo.
echo Press any key to start...
pause > nul
echo.

REM Step 1: Parse DTDs
call scripts\1-parse-all-dtds.bat

REM Step 2: Generate XML
call scripts\2-generate-all-xml.bat

REM Step 3: Track Coverage
call scripts\3-track-coverage.bat

echo.
echo ========================================
echo Complete workflow finished!
echo ========================================
echo.
echo Generated files:
echo - Schemas: schemas/
echo - XML files: output/
echo - Coverage CSV: coverage/all-dtds-coverage.csv
echo - Customer reports: reports/
echo.
pause
