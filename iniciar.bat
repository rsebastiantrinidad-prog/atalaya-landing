@echo off
rem Abre la landing de Radar de Leads en http://localhost:5180
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias por primera vez...
  call npm install
)
start "" http://localhost:5180
call npm run dev
