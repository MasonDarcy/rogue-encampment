@echo off
title Campfire Server
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  call npm install --omit=dev
)
call npm start
pause
