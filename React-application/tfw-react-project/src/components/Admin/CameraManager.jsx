import {useContext, useEffect, useState, useRef, useLayoutEffect} from "react";
import { StationsContext } from "../../contexts/StationsContext";
import DropdownFilter from "../DropdownFilter/DropdownFilter";
import "./StationManager.css";
import CameraCalibrationUploader from "../CameraCalibration/CameraCalibrationUploader.jsx";
import { AnimatePresence, motion } from "motion/react";

function CameraManager() {
    const { stations } = useContext(StationsContext);
    const [selectedStationId, setSelectedStationId] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] = useState(null);
    const [calibrateIsVisible, setCalibrateIsVisible] = useState(false);
    const calibrateSectionRef = useRef(null);

    const selectedStation = stations.find((s) => s.id === selectedStationId);

    const MAX_NAME_LENGTH = 50;

    useEffect(() => {
        if (selectedStationId) {
            fetchCameras(selectedStationId);
        } else {
            setCameras([]);
            setSelectedCameraId(null);
        }
    }, [selectedStationId]);

    useLayoutEffect(() => {
        if (calibrateIsVisible && calibrateSectionRef.current) {
            calibrateSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [calibrateIsVisible]);

    const fetchCameras = async (stationId) => {
        try {
            const res = await fetch(`/api/stations/${stationId}/cameras`);
            if (res.ok) {
                const data = await res.json();
                setCameras(data);
            } else {
                console.error("Failed to fetch cameras");
                setCameras([]);
            }
        } catch (err) {
            console.error("Error fetching cameras:", err);
            setCameras([]);
        }
    };

    const handleCameraChange = (e) => {
        setSelectedCameraId(e.target.value ? parseInt(e.target.value) : null)
        setCalibrateIsVisible(false);
    }

    const handleAddCamera = async () => {
        if (!selectedStationId) {
            alert("Please select a station first");
            return;
        }

        let nameInput;
        while (true) {
            nameInput = window.prompt(`Please enter a name for the camera (1-${MAX_NAME_LENGTH} characters):`);
            if (nameInput === null) {
                return;
            }
            const trimmed = nameInput.trim();
            if (!trimmed) {
                alert("Camera name cannot be empty.");
                continue;
            }
            if (trimmed.length > MAX_NAME_LENGTH) {
                alert(`Camera name cannot exceed ${MAX_NAME_LENGTH} characters.`);
            }

            nameInput = trimmed;
            break;
        }

        try {
            const res = await fetch("/api/cameras", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    stationId: selectedStationId,
                    name: nameInput,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.message || "Failed to add camera");
            }

            console.log("camera added");
            alert("Camera successfully added");
            await fetchCameras(selectedStationId);

        } catch (err) {
            console.error(err);
            alert("Failed to add camera");
        }
    };

    const handleDeleteCamera = async () => {
        if (!selectedCameraId) {
            alert("Please select a camera to delete");
            return;
        }

        const selectedCamera = cameras.find(c => c.id === selectedCameraId);
        if (!selectedCamera) {
            alert("Selected camera not found");
            return;
        }

        if (!window.confirm(`Please confirm removal of Camera ${selectedCamera.id}`)) {
            return;
        }

        try {
            const res = await fetch(`/api/cameras/${selectedCameraId}`, {
                method: "DELETE",
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.message || "Failed to delete camera");
            }

            console.log("camera deleted");
            alert("Camera successfully removed");
            
            setSelectedCameraId(null);
            await fetchCameras(selectedStationId);

        } catch (err) {
            console.error(err);
            alert("Failed to delete camera: " + err.message);
        }
        setCalibrateIsVisible(false);
    };

    const handleCalibrateCamera = () => {
        setCalibrateIsVisible(true);
    }

    const canCalibrateCamera = () => {
        return selectedCameraId !== null;
    }

    const canAddCamera = () => {
        return selectedStationId !== null;
    };

    const canDeleteCamera = () => {
        return selectedCameraId !== null;
    };

    const handleCalibrationComplete = () => {
        if (selectedStationId) {
            fetchCameras(selectedStationId);
            setCalibrateIsVisible(false);
        }
    }

    return (
        <div className="station-manager">
            <h2>Camera Manager</h2>
            
            {/* #Integrating dropdown filter as with station manager */}
            <DropdownFilter
                filterType="Station"
                options={[{ id: null, name: "-- Select Station --" }, ...stations]}
                selectedOption={stations.find(s => s.id === selectedStationId) || { name: "Select Station" }}
                onSelect={(option) => {
                    setSelectedStationId(option.id);
                    setSelectedCameraId(null);
                    setCalibrateIsVisible(false);
                }}
            />

            <p>Select a station to view its cameras, then add new cameras or select one to delete.<br/>
                <em>(Camera IDs are auto-generated and cameras are calibrated via the camera calibration tool.)</em></p>
            
            {selectedStationId && (
                <>
                    <div className="input-row">
                        <div className="input-field">
                            <label>Cameras for <strong>{selectedStation?.name}</strong>:</label>
                            <select style={{ marginTop: '10px' }}
                                value={selectedCameraId || ""}
                                onChange={(e) =>  handleCameraChange(e)}
                            >
                                <option value="">-- Select Camera to Delete --</option>
                                {cameras.map((camera) => (
                                    <option key={camera.id} value={camera.id}>
                                        {camera.name} {camera.calibrated ? '(Calibrated)' : '(Not Calibrated)'}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Return total number of cameras at given station */}
                    <div>
                        {cameras.length === 0
                            ? "No cameras found for this station"
                            : `${cameras.length} camera(s) found`
                        }
                    </div>
                </>
            )}

            {/* Buttons activated when station or camera is selected */}
            <div className="button-row">
                <button onClick={handleAddCamera} disabled={!canAddCamera()}
                    className="add-button">Add Camera</button>
                <button onClick={handleCalibrateCamera} disabled={!canCalibrateCamera()}
                    className="calibrate-button">Calibrate Camera</button>
                <button onClick={handleDeleteCamera} disabled={!canDeleteCamera()}
                    className="delete-button">Delete Camera</button>

            </div>

            <AnimatePresence>
                {calibrateIsVisible && (
                    <motion.div
                        key={"calibrate"}
                        ref={calibrateSectionRef}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                    >
                        <CameraCalibrationUploader
                            selectedCamera={selectedCameraId}
                            onCalibrationComplete={handleCalibrationComplete}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}

export default CameraManager;
