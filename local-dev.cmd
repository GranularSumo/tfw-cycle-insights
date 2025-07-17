@echo off
REM Run the three dev servers concurrently with colors and names
npx concurrently -k -n BACKEND,FRONTEND,YOLO,SIMULATION -c magenta,cyan,yellow,green ^
    "cd spring-boot-application && gradlew bootRun" ^
    "cd React-application\tfw-react-project && npm run dev" ^
    ".venv\Scripts\python.exe -m uvicorn imageUploadDetection:app --reload --port 8000 --app-dir python-application/app" ^
    ".venv\Scripts\python.exe python-application\app\sensor_simulation.py"