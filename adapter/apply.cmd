@echo off
rem Re-apply the refined UI after a Paseo update. Undo: apply.cmd --remove   Report only: apply.cmd --check
setlocal
set ELECTRON_RUN_AS_NODE=1
"%LOCALAPPDATA%\Programs\Paseo\Paseo.exe" "%~dp0apply-refined.cjs" %* > "%TEMP%\paseo-refined.log" 2>&1
type "%TEMP%\paseo-refined.log"
if not defined PASEO_REFINED_NOPAUSE pause
