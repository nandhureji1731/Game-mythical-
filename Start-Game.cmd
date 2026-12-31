@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  echo Missing project dependencies. Install Node.js LTS, then run npm.cmd install in this folder.
  pause
  exit /b 1
)
set "runtime="
for %%N in (node.exe) do set "runtime=%%~$PATH:N"
if not defined runtime if exist "%ProgramFiles%\nodejs\node.exe" set "runtime=%ProgramFiles%\nodejs\node.exe"
if not defined runtime for /f "delims=" %%N in ('powershell.exe -NoProfile -Command "Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' }"') do if not defined runtime if exist "%%N" set "runtime=%%N"
if not defined runtime set "runtime=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not exist "%runtime%" goto missing
"%runtime%" "node_modules\vite\bin\vite.js" --host 127.0.0.1 --open
if errorlevel 1 goto missing
exit /b 0
:missing
echo Could not launch Vite. Check any error above. If Node.js is missing or inaccessible,
echo install Node.js LTS from https://nodejs.org/ and reopen VS Code.
pause
exit /b 1
