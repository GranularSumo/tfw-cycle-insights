import React, { useContext, useState } from 'react';
import Compressor from 'compressorjs';
import {StationsContext} from "../../contexts/StationsContext.js";
import './CameraCalibrationUploader.css';
import ImageCard from "./ImageCard/ImageCard.jsx";
import CameraSelector from "./CameraSelector/CameraSelector.jsx";
import FileUploadeArea from "./FileUploadeArea/FileUploadArea.jsx";

function CameraCalibrationUploader() {
    const [filterType, setFilterType] = useState('Station');
    const [trains] = useState([]);
    const [cameras] = useState([]);

    const [uploadedImages, setUploadedImages] = useState([]);
    const [selectedTrain, setSelectedTrain] = useState(null);
    const [selectedStation, setSelectedStation] = useState(null);
    const [selectedCamera, setSelectedCamera] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [calibrationResults, setCalibrationResults] = useState(null);

    const { stations } = useContext(StationsContext);

    const MAX_IMAGES = 5;

    const submitCalibration = async () => {
        if (!selectedStation || !selectedCamera || uploadedImages.length === 0) {
            alert("Please select a station, camera, and upload at least one image with a reference value");
            return;
        }

        const imagesWithoutReference = uploadedImages.filter(img => !img.referenceValue);
        if (imagesWithoutReference.length > 0) {
            alert("Please add reference values for all uploaded images");
            return;
        }

        setIsSubmitting(true);

        try {
            const formData = new FormData();

            uploadedImages.forEach((imageData, index) => {
                formData.append(`image_${index}`, imageData.file);
                formData.append(`reference_${index}`, imageData.referenceValue);
            });

            formData.append('cameraId', selectedCamera);
            formData.append('sourceType', filterType);
            formData.append('imageCount', uploadedImages.length);

            const res = await fetch('/api/calibrate', {
                method: 'POST',
                body: formData
            });

            if (!res.ok) throw new Error('Calibration failed');

            const results = await res.json();
            setCalibrationResults(results);
            console.log("Calibration Response:", results);
        } catch (e) {
            console.error('Calibration error:', e);
            alert('Calibration failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFiles = async (files) => {
        const fileArray = Array.from(files);
        const availableSlots = MAX_IMAGES - uploadedImages.length;
        const filesToProcess = fileArray.slice(0, availableSlots);

        for (const file of filesToProcess) {
            if (file.type.startsWith('image/')) {
                const compressedFile = await compressIfNeeded(file);
                const newImage = {
                    id: Date.now() + Math.random(),
                    file: compressedFile,
                    name: file.name,
                    referenceValue: '',
                    preview: URL.createObjectURL(compressedFile)
                };

                setUploadedImages(prev => [...prev, newImage]);
            }
        }
    };

    const removeImage = (imageId) => {
        setUploadedImages(prev => {
            const updated = prev.filter(img => img.id !== imageId);
            // Clean up preview URLs
            const removed = prev.find(img => img.id === imageId);
            if (removed?.preview) {
                URL.revokeObjectURL(removed.preview);
            }
            return updated;
        });
    };

    const updateReferenceValue = (imageId, value) => {
        setUploadedImages(prev =>
            prev.map(img =>
                img.id === imageId
                    ? { ...img, referenceValue: value }
                    : img
            )
        );
    };

    const cameraOptions = filterType === 'Station'
        ? (selectedStation?.cameraIds || [])
        : cameras.map(cam => cam.id);

    const MAX_SIZE_MB = 1;
    const QUALITY = 0.8;
    const MAX_DIMENSION = 1920;

    const compressIfNeeded = (file) =>
        new Promise((resolve) => {
            if (file.size <= MAX_SIZE_MB * 1024 * 1024) {
                return resolve(file);
            }

            new Compressor(file, {
                quality: QUALITY,
                maxWidth: MAX_DIMENSION,
                maxHeight: MAX_DIMENSION,
                convertSize: MAX_SIZE_MB * 1024 * 1024,
                success: (result) => {
                    console.log(
                        `Compressed ${file.name} from ${(file.size / 1e6).toFixed(2)} MB ` +
                        `to ${(result.size / 1e6).toFixed(2)} MB`
                    );
                    resolve(result);
                },
                error: (err) => {
                    console.error('Compression error – using original file', err);
                    resolve(file);
                },
            });
        });

    const canAddMore = uploadedImages.length < MAX_IMAGES;

    return (
        <div className="calibration-container">
            <div className="calibration-header">
                <h2>Camera Calibration</h2>
                <div className="instructions-section">
                    <ol>
                        <li>Select a station or train and the camera you want to calibrate</li>
                        <li>Upload up to 5 images that capture a wide range of conditions (day and night lighting, varying bicycle counts, etc.)</li>
                        <li>For each image, enter the actual number of bicycles visible (try to be as accurate as possible)</li>
                        <li>Click “Start Calibration” to optimize the model settings</li>
                    </ol>
                </div>
            </div>

            <CameraSelector
                cameraOptions={cameraOptions}
                setFilterType={setFilterType}
                filterType={filterType}
                setSelectedCamera={setSelectedCamera}
                trains={trains}
                stations={stations}
                selectedTrain={selectedTrain}
                selectedStation={selectedStation}
                setSelectedTrain={setSelectedTrain}
                setSelectedStation={setSelectedStation}
                selectedCamera={selectedCamera}
            />

            <FileUploadeArea
                onFilesAdded={handleFiles}
                canAddMore={canAddMore}
                maxImages={MAX_IMAGES}
                uploadedCount={uploadedImages.length}
            />


            {/* Uploaded Images */}
            {uploadedImages.length > 0 && (
                <div className="images-section">
                    <h3>Uploaded Images</h3>
                    <div className="images-grid">
                        {uploadedImages.map((image) => (
                            <ImageCard
                                key={image.id}
                                image={image}
                                onRemove={removeImage}
                                onReferenceChange={updateReferenceValue}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Submit Button */}
            <div className="submit-section">
                <button
                    onClick={submitCalibration}
                    disabled={isSubmitting || uploadedImages.length === 0}
                    className={`submit-button ${isSubmitting || uploadedImages.length === 0 ? 'disabled' : ''}`}
                >
                    {isSubmitting ? (
                        <span className="loading">
                            <span className="spinner"></span>
                            Calibrating...
                        </span>
                    ) : (
                        'Start Calibration'
                    )}
                </button>
            </div>

            {/* Results */}
            {calibrationResults && (
                <div className="results-section">
                    <h3>Calibration Complete</h3>
                    <div className="results-content">
                        <p><strong>Optimal Settings Found:</strong></p>
                        <pre className="results-data">
                            {JSON.stringify(calibrationResults, null, 2)}
                        </pre>
                    </div>
                </div>
            )}


        </div>
    );
}

export default CameraCalibrationUploader;
