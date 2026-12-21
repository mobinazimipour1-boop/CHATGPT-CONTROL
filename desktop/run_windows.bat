@echo off
cd /d "%~dp0"
py CHATGPT_CONTROL_DESKTOP.py
if errorlevel 1 pause
