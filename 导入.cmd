@echo off
setlocal
chcp 65001 >nul
pushd "%~dp0"
set "PYTHONUTF8=1"
set "PYTHONDONTWRITEBYTECODE=1"
py -3 -B -c "import sys;sys.exit(sys.version_info < (3,10))" >nul 2>&1
if not errorlevel 1 goto py_ok
python -B -c "import sys;sys.exit(sys.version_info < (3,10))" >nul 2>&1
if not errorlevel 1 goto python_ok
echo 请先安装 Python 3.10 或更高版本。请查看先读.md。
set "RESULT=1"
goto done
:py_ok
py -3 -B -X utf8 desktop.py import %*
set "RESULT=%ERRORLEVEL%"
goto done
:python_ok
python -B -X utf8 desktop.py import %*
set "RESULT=%ERRORLEVEL%"
:done
popd
if not defined POLO_BATCH pause
exit /b %RESULT%
