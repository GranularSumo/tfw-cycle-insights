import React, { useContext, useEffect, useState, useRef } from 'react';
import Compressor from 'compressorjs';
import uploadIcon from '../../assets/upload_photo_icon.svg';
import { StationsContext } from '../../contexts/StationsContext.js';
import DropdownFilter from '../DropdownFilter/DropdownFilter.jsx';
import './ImageUpload.css';

export default function ImageUploader() {
    const fileInput = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [filterType, setFilterType] = useState('Station');
    const [trains] = useState([]);

    // Stations & Cameras
    const { stations } = useContext(StationsContext);
    const [selectedStation, setSelectedStation] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] = useState(null);

    // File & submission state
    const [selectedFile, setSelectedFile] = useState(null);
    const [referenceValue, setReferenceValue] = useState('');
    const [submittedReferenceValue, setSubmittedReferenceValue] = useState(null);
    const [bicycleCount, setBicycleCount] = useState(null);

    // Fetch cameras when a station is selected
    useEffect(() => {
        if (filterType === 'Station' && selectedStation) {
            fetch(`/api/stations/${selectedStation.id}/cameras`)
                .then(res => res.json())
                .then(data => setCameras(data))
                .catch(err => {
                    console.error('Error fetching cameras:', err);
                    setCameras([]);
                });
        } else {
            setCameras([]);
        }
        setSelectedCameraId(null);
    }, [filterType, selectedStation]);

    // Build dropdown options for cameras
    const cameraOptions = filterType === 'Station'
        ? cameras.map(cam => ({ id: cam.id, name: cam.name || `Camera ${cam.id}` }))
        : [];

    // Handle file compression
    const MAX_SIZE_MB = 5;
    const QUALITY = 0.98;
    const MAX_DIMENSION = 1920;
    const compressIfNeeded = file =>
        new Promise(resolve => {
            if (file.size <= MAX_SIZE_MB * 1024 * 1024) {
                resolve(file);
            } else {
                new Compressor(file, {
                    quality: QUALITY,
                    maxWidth: MAX_DIMENSION,
                    maxHeight: MAX_DIMENSION,
                    convertSize: MAX_SIZE_MB * 1024 * 1024,
                    success: result => resolve(result),
                    error: () => resolve(file)
                });
            }
        });

    const handleFile = async file => {
        if (!file) return;
        const processed = await compressIfNeeded(file);
        setSelectedFile(processed);
    };

    // Handlers for drag/drop and file input
    const onFileChange = e => handleFile(e.target.files[0]);
    const onDrop = e => {
        e.preventDefault();
        setIsDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    };
    const onDragOver = e => {
        e.preventDefault();
        setIsDragOver(true);
    };
    const onDragLeave = () => setIsDragOver(false);

    // Submit image and reference values
    const submitCheck = () => {
        if (selectedStation && selectedCameraId && selectedFile) {
            setSubmittedReferenceValue(referenceValue ? parseInt(referenceValue, 10) : null);
            sendImage(selectedFile);
        } else {
            alert('A file, station and camera must be selected before submission');
        }
    };

    const sendImage = async file => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('cameraId', selectedCameraId);
        formData.append('sourceType', filterType);
        formData.append(
            'referenceValue',
            submittedReferenceValue != null ? submittedReferenceValue : ''
        );

        try {
            const res = await fetch('/api/uploadImage', { method: 'POST', body: formData });
            if (!res.ok) throw new Error('Upload failed');
            const count = await res.json();
            setBicycleCount(count);
            console.log('Detection Response:', count);
        } catch (e) {
            console.error('Upload error:', e);
            alert('Upload failed. Please try again.');
        }
    };

    return (
        <div className="drop-zone-container">
            <input
                type="file"
                accept="image/png, image/jpeg"
                ref={fileInput}
                onChange={onFileChange}
                style={{ display: 'none' }}
            />

            <div
                className={`drop-zone ${isDragOver ? 'is-dragover' : ''}`}
                onClick={() => fileInput.current.click()}
                onDragOver={onDragOver}
                onDragEnter={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
            >
                <img src={uploadIcon} alt="Upload icon" />
                <p><strong>Choose an image</strong> or drag one here.</p>
            </div>

            {selectedFile && <p className="image-name">Image: {selectedFile.name}</p>}

            <p><strong>Upload an image, and select a station and camera to submit</strong></p>

            <div className="filter-row">
                <div className="filter-buttons">
                    <button
                        className={filterType === 'Train' ? 'active' : ''}
                        onClick={() => { setFilterType('Train'); setSelectedStation(null); }}
                    >Train</button>
                    <button
                        className={filterType === 'Station' ? 'active' : ''}
                        onClick={() => { setFilterType('Station'); setSelectedStation(null); }}
                    >Station</button>
                </div>

                <DropdownFilter
                    filterType={filterType}
                    options={filterType === 'Train' ? trains : stations}
                    selectedOption={filterType === 'Train' ? trains.find(t => t.id === selectedStation?.id) : selectedStation}
                    onSelect={opt => {
                        if (filterType === 'Train') {
                            // handle train selection if implemented
                        } else {
                            setSelectedStation(opt);
                        }
                        setSelectedCameraId(null);
                    }}
                />

                <DropdownFilter
                    filterType="Camera"
                    options={cameraOptions}
                    selectedOption={cameraOptions.find(o => o.id === selectedCameraId)}
                    onSelect={opt => setSelectedCameraId(opt.id)}
                />
            </div>

            <div className="submit-row">
                <input
                    type="number"
                    className="reference-input"
                    min="0"
                    value={referenceValue}
                    onChange={e => setReferenceValue(e.target.value)}
                    onKeyDown={e => { if (e.key === '-' || e.key === '.') e.preventDefault(); }}
                    placeholder="Expected value (optional)"
                />
                <button className="submit-button" onClick={submitCheck}>Submit</button>
            </div>

            {bicycleCount && (
                <div className="results">
                    <p><strong>Detected count:</strong> {bicycleCount.count}</p>
                    {submittedReferenceValue != null && (
                        <p>Expected count: {submittedReferenceValue}</p>
                    )}
                </div>
            )}
        </div>
    );
}
