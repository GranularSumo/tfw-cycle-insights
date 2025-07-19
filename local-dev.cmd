@echo off
REM Run the three dev servers concurrently with colors and names
npx concurrently -k -n BACKEND,FRONTEND,YOLO,SIMULATION -c magenta,cyan,yellow,green ^
    "cd spring-boot-application && gradlew bootRun" ^
    "cd React-application\tfw-react-project && npm run dev" ^
    "uvicorn imageUploadDetection:app --reload --port 8000 --app-dir python_applications/models" ^