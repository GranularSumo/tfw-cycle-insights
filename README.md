# TfW Cycle Insights

**A university group project for Transport for Wales (TfW)**

## Project Overview

This was developed as a capstone project during my Software Engineering MSc at Cardiff University in collaboration with Transport for Wales. 
The system provides bicycle counting and monitoring at train stations using YOLO (You Only Look Once) object detection models.

### What it does:
- **Real-time bicycle detection** using CCTV cameras and YOLO computer vision models
- **Live dashboard** showing bicycle counts, station capacity, and usage trends
- **Historical data analysis** with charts, reports, and CSV exports
- **Admin interface** for managing stations, cameras, and system configuration
- **Network simulation tools** for testing and development

### Key Features:
- Multi-service architecture (Spring Boot backend, React frontend, Python ML services)
- Real-time data streaming with Server-Sent Events (SSE)
- Interactive Transport for Wales route map
- Camera calibration system for improved detection accuracy

## Team Contributors

This was a collaborative group project developed by a team of Software Engineering students at Cardiff University. All team members contributed to different aspects of the system.

## Architecture

- **Backend**: Spring Boot REST API with MariaDB database
- **Frontend**: React SPA with real-time data updates
- **ML Services**: Python FastAPI services for YOLO object detection
- **Infrastructure**: Terraform for deployment automation