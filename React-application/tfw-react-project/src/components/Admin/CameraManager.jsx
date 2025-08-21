import { AnimatePresence, motion } from "motion/react";
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { StationsContext } from "../../contexts/StationsContext";
import CameraCalibrationUploader from "../CameraCalibration/CameraCalibrationUploader.jsx";
import DropdownFilter from "../DropdownFilter/DropdownFilter";
import "./StationManager.css";

function CameraManager() {
  const { stations } = useContext(StationsContext);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState(null);
  const [calibrateIsVisible, setCalibrateIsVisible] = useState(false);
  const calibrateSectionRef = useRef(null);
  const selectedCameraSectionRef = useRef(null);
  const cameraSectionRef = useRef(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editError, setEditError] = useState("");

  const selectedStation = stations.find((s) => s.id === selectedStationId);
  const selectedCamera = cameras.find((s) => s.id === selectedCameraId);

  const [allCameras, setAllCameras] = useState([]);

  const fetchAllCameras = useCallback(async () => {
    try {
      const promises = stations.map((station) =>
        fetch(`/api/stations/${station.id}/cameras`)
          .then((res) => (res.ok ? res.json() : []))
          .catch(() => []),
      );
      const results = await Promise.all(promises);
      const flatCameras = results.flat();
      setAllCameras(flatCameras);
    } catch (err) {
      console.error("Error fetching all cameras:", err);
      setAllCameras([]);
    }
  }, [stations]);

  useEffect(() => {
    if (stations.length > 0) {
      fetchAllCameras();
    }
  }, [fetchAllCameras, stations]);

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
      calibrateSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [calibrateIsVisible]);

  useEffect(() => {
    if (selectedCameraId && selectedCameraSectionRef.current) {
      const timeoutId = setTimeout(() => {
        if (selectedCameraSectionRef.current) {
          selectedCameraSectionRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [selectedCameraId]);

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

  const handleCameraChange = (camera) => {
    setSelectedCameraId(camera.id || null);
    setCalibrateIsVisible(false);
  };

  const handleAddCamera = async () => {
    if (!selectedStationId) {
      alert("Please select a station first");
      return;
    }

    let nameInput;
    while (true) {
      nameInput = window.prompt(
        `Please enter a name for the camera (1-${MAX_NAME_LENGTH} characters):`,
      );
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
        continue;
      }

      const duplicate = cameras.find(
        cam => cam.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        alert("A camera with this name already exists at this station");
        continue;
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
      await fetchAllCameras();
    } catch (err) {
      console.error(err);
      alert("Failed to add camera");
    }
  };

  const handleEditName = () => {
    if (selectedCamera) {
      setIsEditingName(true);
      setEditedName(selectedCamera.name);
      setEditError("");
    }
  };

  const handleCancelEdit = () => {
    setIsEditingName(false);
    setEditedName("");
    setEditError("");
  };

  const validateCameraName = (name) => {
    const trimmed = name.trim();
    
    if (!trimmed) {
      return "Camera name cannot be empty";
    }
    
    if (trimmed.length > MAX_NAME_LENGTH) {
      return `Camera name cannot exceed ${MAX_NAME_LENGTH} characters`;
    }
    
    // Check for duplicates
    const duplicate = cameras.find(
      cam => cam.id !== selectedCameraId &&
      cam.name.toLowerCase() === trimmed.toLowerCase()
    );
    
    if (duplicate) {
      return "A camera with this name already exists";
    }
    
    return null;
  };

  const handleSaveEdit = async () => {
    const trimmedName = editedName.trim();
    const error = validateCameraName(editedName);
    
    if (error) {
      setEditError(error);
      return;
    }

    if (trimmedName === selectedCamera.name) {
      handleCancelEdit();
      return;
    }

    try {
      const res = await fetch(`/api/cameras/${selectedCameraId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update camera name");
      }

      console.log("camera name updated");
      alert("Camera name successfully updated");
      
      // Refresh on update
      await fetchCameras(selectedStationId);
      await fetchAllCameras();
      
      handleCancelEdit();
    } catch (err) {
      console.error(err);
      alert("Failed to update camera name");
    }
  };

  const handleDeleteCamera = async (id, e) => {
    if (e) e.stopPropagation();
    const targetId = id ?? selectedCameraId;
    if (!targetId) {
      alert("Please select a camera to delete");
      return;
    }
    const cam = cameras.find((c) => c.id === targetId);
    if (!cam) {
      alert("Selected camera not found");
      return;
    }
    if (!window.confirm(`Please confirm removal of Camera ${cam.id}`)) return;

    try {
      const res = await fetch(`/api/cameras/${targetId}`, { method: "DELETE" });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete camera");
      }
      alert("Camera successfully removed");
      if (selectedCameraId === targetId) setSelectedCameraId(null);
      await fetchCameras(selectedStationId);
      await fetchAllCameras();
    } catch (err) {
      console.error(err);
      alert("Failed to delete camera: " + err.message);
    }
    setCalibrateIsVisible(false);
  };

  const handleCalibrateCamera = () => {
    setCalibrateIsVisible(true);
  };

  const canCalibrateCamera = () => {
    return selectedCameraId !== null;
  };

  const canAddCamera = () => {
    return selectedStationId !== null;
  };

  const handleCalibrationComplete = () => {
    if (selectedStationId) {
      fetchCameras(selectedStationId);
      fetchAllCameras();
      setCalibrateIsVisible(false);
    }
  };

  return (
    <div className="station-manager">
      <h2>Camera Manager</h2>

      <div className="dashboard-overview">
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-number">{stations.length}</div>
            <div className="stat-label">Active Stations</div>
          </div>

          <div className="stat-card">
            <div className="stat-number">{allCameras.length}</div>
            <div className="stat-label">Total Cameras</div>
          </div>

          <div className="stat-card">
            <div className="stat-number">
              {allCameras.filter((c) => c.calibrated).length}
            </div>
            <div className="stat-label">Calibrated</div>
            <div className="stat-indicator calibrated">✅</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {allCameras.filter((c) => !c.calibrated).length}
            </div>
            <div className="stat-label">Need Calibrating</div>
            <div className="stat-indicator needs-calibration">⚠️</div>
          </div>
        </div>
      </div>

      <div className="station-selection-compact">
        <div className="selection-content">
          <div className="selection-text">
            <h3>Select Station</h3>
            <p>Choose a station to manage its cameras</p>
          </div>
          <div className="selection-dropdown">
            <DropdownFilter
              filterType="Station"
              options={[
                { id: null, name: "-- Choose a Station --" },
                ...stations,
              ]}
              selectedOption={
                stations.find((s) => s.id === selectedStationId) || {
                  name: "Choose a Station",
                }
              }
              onSelect={(option) => {
                setSelectedStationId(option.id);
                setSelectedCameraId(null);
                setCalibrateIsVisible(false);
                setIsEditingName(false)

                if (option.id) {
                  setTimeout(() => {
                    if (cameraSectionRef.current) {
                      cameraSectionRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }, 150);
                }
              }}
            />
          </div>
        </div>
      </div>

      {selectedStationId && (
        <>
          <div className="camera-section" ref={cameraSectionRef}>
            <div className="section-header">
              <h3 className="section-title">Cameras</h3>
              <button
                onClick={handleAddCamera}
                disabled={!canAddCamera()}
                className="add-button"
              >
                Add Camera
              </button>
            </div>

            <div className="camera-info">
              {cameras.length === 0 ? (
                <span className="no-cameras-text">
                  No cameras currently registered for this station
                </span>
              ) : (
                <div className="camera-summary">
                  <strong>
                    {cameras.length} camera{cameras.length !== 1 ? "s" : ""}{" "}
                    registered at {selectedStation?.name}
                  </strong>
                  <div className="camera-stats">
                    {cameras.filter((c) => !c.calibrated).length === 0 ? (
                      <strong className="all-calibrated">
                        ✅ All cameras are calibrated
                      </strong>
                    ) : (
                      <strong className="need-calibration">
                        ⚠️ {cameras.filter((c) => !c.calibrated).length} camera
                        {cameras.filter((c) => !c.calibrated).length !== 1
                          ? "s"
                          : ""}{" "}
                        need
                        {cameras.filter((c) => !c.calibrated).length === 1
                          ? "s"
                          : ""}{" "}
                        calibrating
                      </strong>
                    )}
                  </div>
                </div>
              )}
            </div>

            {cameras.length === 0 ? (
              <div className="no-cameras-message">
                <span>No cameras available for this station</span>
              </div>
            ) : (
              <div className="cameras-grid">
                {cameras.map((camera) => (
                  <div
                    key={camera.id}
                    className={`camera-card ${selectedCameraId === camera.id ? "selected" : ""} ${camera.calibrated ? "calibrated" : "not-calibrated"}`}
                    onClick={() => handleCameraChange(camera)}
                  >
                    <div className="camera-card-header">
                      <span className="camera-name">{camera.name}</span>
                    </div>
                    <div className="camera-card-details">
                      <span
                        className={`camera-status ${camera.calibrated ? "calibrated" : "not-calibrated"}`}
                      >
                        {camera.calibrated ? "Calibrated" : "Not Calibrated"}
                      </span>
                    </div>

                    <button
                      className="card-delete-button"
                      title="Remove camera"
                      onClick={(e) => handleDeleteCamera(camera.id, e)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedCameraId && selectedCamera && (
            <div
              className="current-selection-panel"
              ref={selectedCameraSectionRef}
            >
              <h4>Currently Selected Camera</h4>
              <div className="selected-camera-body">
                <div className="row">
                  <span className="label">Name: </span>
                  {isEditingName ? (
                    <div className="edit-name-container">
                      <input
                        type="text"
                        value={editedName}
                        onChange={(e) => {
                          setEditedName(e.target.value);
                          setEditError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleSaveEdit();
                          } else if (e.key === "Escape") {
                            handleCancelEdit();
                          }
                        }}
                        className="edit-name-input"
                        placeholder="Enter camera name"
                        maxLength={MAX_NAME_LENGTH}
                        autoFocus
                      />
                      <div className="edit-name-actions">
                        <button
                          onClick={handleSaveEdit}
                          className="save-edit-button"
                          title="Save changes"
                        >
                          ✓
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="cancel-edit-button"
                          title="Cancel editing"
                        >
                          ✕
                        </button>
                      </div>
                      {editError && (
                        <div className="edit-error-message">{editError}</div>
                      )}
                    </div>
                  ) : (
                    <>
                      <strong>{selectedCamera.name}</strong>
                      <span className="camera-id">(ID: {selectedCamera.id})</span>
                      <button
                        onClick={handleEditName}
                        className="edit-name-button"
                        title="Edit camera name"
                      >
                        ✎
                      </button>
                    </>
                  )}
                </div>

                <div className="row">
                  <span className="label">Ip Address: </span>
                  <strong>192.168.0.1</strong>
                </div>

                <div className="row">
                  <span className="label">Health Status: </span>
                  <strong className="health-status active">Active</strong>
                </div>

                <div className="row">
                  <span className="label">Last Heartbeat: </span>
                  <strong>{new Date().toLocaleString()}</strong>
                </div>

                <div className="row">
                  <span className="label">Calibration Status: </span>
                  <strong
                    className={`camera-status ${
                      selectedCamera.calibrated
                        ? "calibrated"
                        : "not-calibrated"
                    }`}
                  >
                    {selectedCamera.calibrated
                      ? "Calibrated"
                      : "Not Calibrated"}
                  </strong>
                </div>

                {selectedCamera.calibratedAt && (
                  <div className="row">
                    <span className="label">Last Calibrated: </span>
                    <strong>
                      {new Date(selectedCamera.calibratedAt).toLocaleString()}
                    </strong>
                  </div>
                )}

                {selectedCamera.calibrationAccuracy && (
                  <div className="row">
                    <span className="label">Camera Accuracy: </span>
                    <strong>{selectedCamera.calibrationAccuracy}%</strong>
                  </div>
                )}

                {selectedCamera.calibrationMessage && (
                  <div className="row">
                    <span className="label">Status Warning: </span>
                    <strong className="status-warning">
                      {selectedCamera.calibrationMessage}
                    </strong>
                  </div>
                )}
              </div>

              <div className="selected-camera-buttons">
                <button
                  onClick={handleCalibrateCamera}
                  disabled={!canCalibrateCamera()}
                  className="calibrate-button calibrate-wide"
                  title={
                    !canCalibrateCamera()
                      ? "First Select a camera to calibrate."
                      : "Calibrate camera"
                  }
                >
                  Calibrate
                </button>
                {/*<button*/}
                {/*    disabled={!canCalibrateCamera()}*/}
                {/*    className="calibrate-button"*/}
                {/*>*/}
                {/*  Edit*/}
                {/*</button>*/}
              </div>
            </div>
          )}
        </>
      )}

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
