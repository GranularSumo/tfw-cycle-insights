import { useContext, useEffect, useState } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import DropdownFilter from "../DropdownFilter/DropdownFilter";
import "./StationManager.css";

function CameraManager() {
    const { stations } = useContext(StationsContext);
    const [selectedStationId, setSelectedStationId] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] = useState(null);

    const selectedStation = stations.find((s) => s.id === selectedStationId);

    useEffect(() => {
        if (selectedStationId) {
            fetchCameras(selectedStationId);
        } else {
            setCameras([]);
            setSelectedCameraId(null);
        }
    }, [selectedStationId]);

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

    const handleAddCamera = async () => {
        if (!selectedStationId) {
            alert("Please select a station first");
            return;
        }

        try {
            //Model is null because it will be set via reference in image upload
            const res = await fetch("/api/cameras", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    stationId: selectedStationId,
                    preferredModel: null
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
    };

    const canAddCamera = () => {
        return selectedStationId !== null;
    };

    const canDeleteCamera = () => {
        return selectedCameraId !== null;
    };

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
                }}
            />

            <p>Select a station to view its cameras, then add new cameras or select one to delete.<br/>
                <em>(Camera IDs are auto-generated and preferred models are set via image upload referencing.)</em></p>
            
            {selectedStationId && (
                <>
                    <div className="input-row">
                        <div className="input-field">
                            <label>Cameras for <strong>{selectedStation?.name}</strong>:</label>
                            <select style={{ marginTop: '10px' }}
                                value={selectedCameraId || ""}
                                onChange={(e) => setSelectedCameraId(e.target.value ? parseInt(e.target.value) : null)}
                            >
                                <option value="">-- Select Camera to Delete --</option>
                                {cameras.map((camera) => (
                                    <option key={camera.id} value={camera.id}>
                                        Camera {camera.id} {camera.preferredModel ? `(${camera.preferredModel})` : '(No model set)'}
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
                <button onClick={handleDeleteCamera} disabled={!canDeleteCamera()}
                    className="delete-button">Delete Camera</button>
            </div>
        </div>
    );
}

export default CameraManager;
