@echo off
REM Run the four dev servers concurrently with colors and names
npx concurrently -k -n BACKEND,FRONTEND,YOLO,RF-DETR -c magenta,cyan,yellow,green,blue ^
    "cd spring-boot-application && gradlew bootRun" ^
    "cd React-application\tfw-react-project && npm run dev" ^
    "uvicorn yolo:app --reload --port 8000 --app-dir python_applications/models" ^
    "uvicorn rf-detr:app --reload --port 8001 --app-dir python_applications/models" ^