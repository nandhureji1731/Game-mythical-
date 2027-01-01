@echo off
setlocal
cd /d "%~dp0"
set "runtime="
for %%N in (node.exe) do set "runtime=%%~$PATH:N"
if not defined runtime if exist "%ProgramFiles%\nodejs\node.exe" set "runtime=%ProgramFiles%\nodejs\node.exe"
if not defined runtime for /f "delims=" %%N in ('powershell.exe -NoProfile -Command "Get-AppxPackage 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' }"') do if not defined runtime if exist "%%N" set "runtime=%%N"
if not defined runtime goto missing
for %%N in ("%runtime%") do set "bindir=%%~dpN"
set "PATH=%bindir%;%PATH%"
for %%N in ("%bindir%..\node_modules\pnpm\bin\pnpm.mjs") do set "bundledPnpm=%%~fN"
if not exist "node_modules\three\package.json" goto install
if not exist "node_modules\@dimforge\rapier3d-compat\package.json" goto install
if not exist "node_modules\vite\bin\vite.js" goto install
if exist "node_modules\typescript\bin\tsc" goto build
:install
echo First launch requires an internet connection to install the rendering and physics libraries.
if exist "%bindir%npm.cmd" (
  call "%bindir%npm.cmd" install
) else if exist "%bundledPnpm%" (
  echo Using pnpm bundled with Node.js.
  "%runtime%" "%bundledPnpm%" install
) else (
  where.exe pnpm.cmd >nul 2>&1 || goto missing
  call pnpm.cmd install
)
if errorlevel 1 goto installFailed
:build
echo Preparing the website in release...
"%runtime%" "node_modules\typescript\bin\tsc"
if errorlevel 1 goto failed
"%runtime%" "node_modules\vite\bin\vite.js" build --outDir release
if errorlevel 1 goto failed
"%runtime%" offline.mjs release
if errorlevel 1 goto failed
echo Website ready. Follow UPDATE-V4.md to deploy assets and online services to your existing Worker.
exit /b 0
:failed
echo Website preparation failed. Do not upload the output. Review the error above.
pause
exit /b 1
:installFailed
echo Dependency installation failed. See the package manager error above.
pause
exit /b 1
:missing
echo Install Node.js 24 LTS, reopen the terminal and use npm.cmd install then npm.cmd run website.
pause
exit /b 1
