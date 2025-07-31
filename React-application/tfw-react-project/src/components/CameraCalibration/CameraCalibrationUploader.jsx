import React, { useState, useEffect, useRef } from 'react';
import CameraSelector from "./CameraSelector/CameraSelector.jsx";
import FileUploadArea from "./FileUploadArea/FileUploadArea.jsx";
import ImageSection from "./ImageSection/ImageSection.jsx";
import SubmitButton from "./SubmitButton/SubmitButton.jsx";
import ResultsSection from "./ResultsSection/ResultsSection.jsx";
import styles from "./CameraCalibrationUploader.module.css";

const MAX_IMAGES = 5;

export default function CameraCalibrationUploader() {
    const [uploadedImages, setUploadedImages] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [calibrationResults, setCalibrationResults] = useState(null);
    const [cameraId, setCameraId] = useState(null);
    const [sourceType, setSourceType] = useState('Station');
    const resultsRef = useRef(null);
    const imageSectionRef = useRef(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectorResetKey, setSelectorResetKey] = useState(0);

    useEffect(() => {
        if (uploadedImages.length == MAX_IMAGES)
        {imageSectionRef.current?.scrollIntoView({ behavior: "smooth" });}
    })

    useEffect(() => {
        if (calibrationResults) {
            resultsRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [calibrationResults]);

    useEffect(() => {
        if (calibrationResults) {
            setModalOpen(true);
        }
    }, [calibrationResults]);
    
    const handleClose = () => {
        setModalOpen(false);
        setCalibrationResults(null);
        setUploadedImages([]);
        setCameraId(null);
        setSourceType('Station');
        setSelectorResetKey(prev => prev + 1);
    };

    const addImage = (img) => setUploadedImages(prev => [...prev, img]);

    const validateSubmission = () => {
        if (!cameraId || uploadedImages.length === 0) {
            alert("Please select a station, camera, and upload at least one image with a reference value");
            return false;
        }

        const imagesWithoutReference = uploadedImages.filter(img => !img.referenceValue);
        if (imagesWithoutReference.length > 0) {
            alert("Please add reference values for all uploaded images");
            return false;
        }

        return true;
    };

    const buildFormData = () => {
        const formData = new FormData();

        uploadedImages.forEach(({ file }) => {
            formData.append('images', file);
        });

        uploadedImages.forEach(({ referenceValue }) => {
            formData.append('referenceValues', referenceValue);
        });

        formData.append('cameraId', cameraId);
        formData.append('sourceType', sourceType);

        return formData;
    };

    const submitCalibration = async () => {
        if (!validateSubmission()) return;

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/calibrate', {
                method: 'POST',
                body: buildFormData(),
                headers: { 'Accept': 'application/json' }
            });

            if (!response.ok) throw new Error('Calibration failed');

            const results = await response.json();
            setCalibrationResults(results);
            console.log("Calibration Response:", results);
        } catch (error) {
            console.error('Calibration error:', error);
            alert('Calibration failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCameraChange = ({ cameraId, sourceType }) => {
        setCameraId(cameraId);
        setSourceType(sourceType);
    };

    return (
        <div className={styles.calibrationContainer}>
            <div className={styles.calibrationHeader}>
                <h2>Camera Calibration</h2>
                <div className={styles.instructionsSection}>
                    <ol>
                        <li>Select a station or train and the camera you want to calibrate</li>
                        <li>Upload up to 5 images that capture a wide range of conditions (day and night lighting, varying bicycle counts, etc.)</li>
                        <li>For each image, enter the actual number of bicycles visible (try to be as accurate as possible)</li>
                        <li>Click "Start Calibration" to optimize the model settings</li>
                    </ol>
                </div>
            </div>

            <CameraSelector onChange={handleCameraChange} key={selectorResetKey}/>

            <FileUploadArea
                maxImages={MAX_IMAGES}
                uploadedCount={uploadedImages.length}
                onImageAdded={addImage}
            />

            <div ref={imageSectionRef}>
                <ImageSection
                images={uploadedImages}
                setImages={setUploadedImages}
                />
            </div>

            <SubmitButton
                submitCalibration={submitCalibration}
                isSubmitting={isSubmitting}
                uploadedImages={uploadedImages}
            />

            {modalOpen && calibrationResults && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <ResultsSection calibrationResults={calibrationResults} />
                        <button className={styles.closeBtn} onClick={handleClose}>
                            Close
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

