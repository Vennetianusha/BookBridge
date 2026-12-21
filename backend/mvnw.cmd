@echo off
setlocal enabledelayedexpansion

set "MAVEN_PROJECTBASEDIR=%~dp0"
if "%MAVEN_PROJECTBASEDIR:~-1%"=="\" set "MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%"

if defined JAVA_HOME (
  if exist "%JAVA_HOME%\bin\java.exe" (
    set "JAVACMD=%JAVA_HOME%\bin\java.exe"
  )
)

if not defined JAVACMD (
  if exist "C:\Program Files\Java\jdk-21.0.12\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-21.0.12"
    set "JAVACMD=%JAVA_HOME%\bin\java.exe"
  ) else (
    for /f "delims=" %%i in ('where java 2^>nul') do (
      if not defined JAVACMD set "JAVACMD=%%i"
    )
  )
)

if not defined JAVACMD (
  echo ERROR: Java 21 not found. Set JAVA_HOME to your JDK 21 directory.
  exit /b 1
)

set "WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar"
if not exist "%WRAPPER_JAR%" (
  echo ERROR: Missing %WRAPPER_JAR%
  exit /b 1
)

"%JAVACMD%" -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECTBASEDIR%" -cp "%WRAPPER_JAR%" org.apache.maven.wrapper.MavenWrapperMain %*
exit /b %ERRORLEVEL%
