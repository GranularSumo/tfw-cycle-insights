import { AnimatePresence, motion } from "motion/react";
import React, { useContext, useEffect, useRef, useState } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import DropdownFilter from "../DropdownFilter/DropdownFilter";
import FileUploadArea from "../FileUploadArea/FileUploadArea";
import "./ManualUpload.css";
import "./StationManager.css";

function ManualUpload() {
  const { stations } = useContext(StationsContext);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [referenceValue, setReferenceValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectionResult, setDetectionResult] = useState(null);
  
  const uploadSectionRef = useRef(null);
  const resultsSectionRef = useRef(null);

  const selectedStation = stations.find((s) => s.id === selectedStationId);
  const selectedCamera = cameras.find((c) => c.id === selectedCameraId);

  useEffect(() => {
    if (selectedStationId) {
      fetchCameras(selectedStationId);
    } else {
      setCameras([]);
      setSelectedCameraId(null);
    }
  }, [selectedStationId]);

  // Go to results after detection
  useEffect(() => {
    if (detectionResult && resultsSectionRef.current) {
      setTimeout(() => {
        resultsSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    }
  }, [detectionResult]);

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

  const handleAdd = (imageData) => {
    setUploadedImage(imageData);
    setDetectionResult(null);
  };

  const handleRemove = () => {
    if (uploadedImage?.preview) {
      URL.revokeObjectURL(uploadedImage.preview);
    }
    setUploadedImage(null);
    setReferenceValue("");
    setDetectionResult(null);
  };

  const canSubmit = () => {
    return selectedStationId && selectedCameraId && uploadedImage && !isProcessing;
  };

  const handleSubmit = async () => {
    if (!canSubmit()) {
      alert("Please select a station, camera, and upload an image before submission");
      return;
    }

    setIsProcessing(true);
    setDetectionResult(null);

    const formData = new FormData();
    formData.append("image", uploadedImage.file);
    formData.append("cameraId", selectedCameraId);
    formData.append("sourceType", "Station");
    formData.append("referenceValue", referenceValue || "");

    try {
      const res = await fetch("/api/uploadImage", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Detection failed");

      const result = await res.json();
      setDetectionResult({
        count: result.count,
        referenceValue: referenceValue ? parseInt(referenceValue, 10) : null,
        timestamp: new Date().toLocaleString(),
      });
      
      console.log("Detection Response: ", result);
    } catch (error) {
      console.error("Detection error: ", error);
      alert("Detection failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  //Stay on file upload area if resetting
  const handleReset = () => {
    handleRemove();
    if (uploadSectionRef.current) {
      uploadSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  };

  return (
    <div className="station-manager">
      <h2>Manual Detection</h2>
    
      <div className="station-selection-compact">
        <div className="selection-content">
          <div className="selection-text">
            <h3>Select Station</h3>
            <p>Choose where this image was taken</p>
          </div>
          <div className="selection-dropdown">
            <DropdownFilter
              filterType="Station"
              options={[
                { id: null, name: "-- Choose a Station --" },
                ...stations,
              ]}
              selectedOption={
                selectedStation || { name: "Choose a Station" }
              }
              onSelect={(option) => {
                setSelectedStationId(option.id);
                setSelectedCameraId(null);
              }}
            />
          </div>
        </div>
      </div>

      {/* Load when camera is selected */}
      {selectedStationId && (
        <div className="camera-section">
          <div className="section-header">
            <h3 className="section-title">Cameras</h3>
          </div>
          
          {cameras.length === 0 ? (
            <div className="no-cameras-message">
              <span>No cameras available for this station</span>
            </div>
          ) : (
            <>
              {/* Use the format of the calibration feature for cameras */}
              <div className="camera-info">
                <span className="camera-selection-info">
                  Select the camera that captured this image
                </span>
              </div>
              <div className="cameras-grid">
                {cameras.map((camera) => (
                  <div
                    key={camera.id}
                    className={`camera-card ${selectedCameraId === camera.id ? "selected" : ""}`}
                    onClick={() => setSelectedCameraId(camera.id)}
                  >
                    <div className="camera-card-header">
                      <span className="camera-name">{camera.name}</span>
                    </div>
                    <div className="camera-card-details">
                      <span className={`camera-status ${camera.calibrated ? "calibrated" : "not-calibrated"}`}>
                        {camera.calibrated ? "Calibrated" : "Not Calibrated"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Use the format of the calibration feature for file upload */}
      {selectedCameraId && (
        <div ref={uploadSectionRef} className="camera-section">
          <div className="section-header">
            <h3 className="section-title">Upload Image</h3>
          </div>
          
          {!uploadedImage ? (
            <FileUploadArea
              maxImages={1}
              uploadedCount={0}
              onImageAdded={handleAdd}
            />
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="uploaded-image-section"
              >
                <div className="uploaded-image-container">
                  <div className="uploaded-image-preview">
                    <img
                      src={uploadedImage.preview}
                      alt="Uploaded"
                      className="uploaded-image"
                    />
                    <p className="uploaded-image-name">
                      {uploadedImage.name}
                    </p>
                  </div>
                  
                  <div className="uploaded-image-controls">
                    <label className="reference-label">
                      Reference Value (Optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={referenceValue}
                      onChange={(e) => setReferenceValue(e.target.value)}
                      placeholder="Actual bicycle count"
                      disabled={isProcessing}
                      className="reference-input-field"
                    />
                    <p className="reference-help-text">
                      Enter the number of bicycles you see for an accuracy comparison
                    </p>
                    
                    <div className="detection-action-buttons">
                      <button
                        onClick={handleSubmit}
                        disabled={!canSubmit()}
                        className="add-button"
                      >
                        {isProcessing ? "Processing..." : "Run Detection"}
                      </button>
                      <button
                        onClick={handleRemove}
                        disabled={isProcessing}
                        className="delete-button"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      )}

      {/* Use the format of the calibration feature for results */}
      {detectionResult && (
        <AnimatePresence>
          <motion.div
            ref={resultsSectionRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="current-selection-panel detection-results-panel"
          >
            <h4>Detection Results</h4>
            <div className="selected-camera-body">
              <div className="row">
                <span className="label">Station: </span>
                <strong>{selectedStation?.name}</strong>
              </div>
              <div className="row">
                <span className="label">Camera: </span>
                <strong>{selectedCamera?.name}</strong>
              </div>
              <div className="row">
                <span className="label">Detected Count: </span>
                <strong className="detected-count">
                  {detectionResult.count} bicycle{detectionResult.count !== 1 ? "s" : ""}
                </strong>
              </div>
              {detectionResult.referenceValue !== null && (
                <>
                  <div className="row">
                    <span className="label">Reference Count: </span>
                    <strong>{detectionResult.referenceValue}</strong>
                  </div>
                  <div className="row">
                    <span className="label">Accuracy: </span>
                    <strong className={
                      detectionResult.count === detectionResult.referenceValue
                        ? "accuracy-match"
                        : "accuracy-mismatch"
                    }>
                      {detectionResult.count === detectionResult.referenceValue
                        ? "✅ Exact Match"
                        : `⚠️ Difference of ${Math.abs(detectionResult.count - detectionResult.referenceValue)}`}
                    </strong>
                  </div>
                </>
              )}
              <div className="row">
                <span className="label">Processed at: </span>
                <strong>{detectionResult.timestamp}</strong>
              </div>
            </div>
            
            <div className="selected-camera-buttons">
              <button
                onClick={handleReset}
                className="calibrate-button calibrate-wide"
              >
                New Detection
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Loading circle when processing */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="processing-overlay"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="processing-modal"
            >
              <div className="processing-spinner" />
              <p className="processing-text">Processing Image...</p>
              <p className="processing-subtext">
                Running bicycle detection
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ManualUpload;
