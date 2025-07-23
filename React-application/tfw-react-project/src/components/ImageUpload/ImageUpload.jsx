import {useContext, useRef, useState} from 'react';
import Compressor from 'compressorjs';
import uploadIcon from '../../assets/upload_photo_icon.svg';
import {StationsContext} from '../../contexts/StationsContext.js';
import DropdownFilter from '../Filters/DropdownFilter/DropdownFilter.jsx';
import './ImageUpload.css';

function ImageUploader() {
    const fileInput = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [filterType, setFilterType] = useState('Station');
    const [trains] = useState([]);
    const [cameras] = useState([]);

    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedTrain, setSelectedTrain] = useState(null);
    const [selectedStation, setSelectedStation] = useState(null);
    const [selectedCamera, setSelectedCamera] = useState(null);

    const {stations} = useContext(StationsContext);
    const [referenceValue, setReferenceValue] = useState('');
    const [submittedReferenceValue, setSubmittedReferenceValue] = useState(null);
    const [bicycleCount, setBicycleCount] = useState(null);


    const submitCheck = () => {
        if (selectedStation && selectedCamera && selectedFile) {
            setSubmittedReferenceValue(referenceValue ? parseInt(referenceValue, 10) : null);
            sendImage(selectedFile);
        } else {
            alert("A file, station and camera must be selected before submission")
        }
    };

    const sendImage = async file => {
        const formData = new FormData();
        formData.append('image', file);
        //formData.append('stationId', selectedStation?.id);
        formData.append('cameraId', selectedCamera);
        formData.append('sourceType', filterType)
        //This can be used in future for preferential models
        formData.append('referenceValue', submittedReferenceValue != null ? submittedReferenceValue : '');


        try {
            const res = await fetch('/api/uploadImage', {method: 'POST', body: formData});
            if (!res.ok) throw new Error('Upload failed');
            const count = await res.json();
            setBicycleCount(count);
            console.log("Detection Response:", count);
        } catch (e) {
            console.error('Upload error:', e);
        }
    };

    const handleFile = async (file) => {
        if (!file) return;

        const processed = await compressIfNeeded(file);
        setSelectedFile(processed);
    };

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

    const cameraOptions = filterType === 'Station'
        ? (selectedStation?.cameraIds || [])
        : cameras.map(cam => cam.id);

    /* ─────────────────────── compression settings ─────────────────────── */
    const MAX_SIZE_MB = 1;     // any image over 1 MB will be compressed
    const QUALITY = 0.8;   // Can be in range of 0–1, tweak to taste
    const MAX_DIMENSION = 1920;  // The resize cap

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

    return (
        <div className="drop-zone-container">
            <input
                type="file"
                accept="image/png, image/jpeg"
                ref={fileInput}
                onChange={onFileChange}
                style={{display: 'none'}}
            />
            <div
                className={`drop-zone ${isDragOver && 'is-dragover'}`}
                onClick={() => fileInput.current.click()}
                onDragOver={onDragOver}
                onDragEnter={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
            >
                <img src={uploadIcon} alt="Upload icon"/>
                <p><strong>Choose an image</strong> or drag one here.</p>
                &nbsp;
            </div>

            {selectedFile && selectedFile.name && (
                <p className="image-name">Image: {selectedFile.name}</p>
            )}
            &nbsp;

            <p><strong>Upload an image, and select a station and camera to submit</strong></p>

            <div className="filter-row">
                {/*We may not need a selector for trains in future, so layout can be subject to change*/}
                <div className="filter-buttons">
                    <button
                        className={filterType === 'Train' ? 'active' : ''}
                        onClick={() => {
                            setFilterType('Train');
                            setSelectedCamera(null);
                        }}
                    >Train
                    </button>
                    <button
                        className={filterType === 'Station' ? 'active' : ''}
                        onClick={() => {
                            setFilterType('Station');
                            setSelectedCamera(null);
                        }}
                    >Station
                    </button>
                </div>
                <DropdownFilter
                    filterType={filterType}
                    options={filterType === 'Train' ? trains : stations}
                    selectedOption={filterType === 'Train' ? selectedTrain : selectedStation}
                    onSelect={opt => {
                        if (filterType === 'Train') {
                            setSelectedTrain(opt);
                            setSelectedStation(null);
                        } else {
                            setSelectedStation(opt);
                            setSelectedTrain(null);
                        }
                        setSelectedCamera(null);
                    }}
                />
                <DropdownFilter
                    filterType="Camera"
                    options={cameraOptions}
                    selectedOption={selectedCamera}
                    onSelect={setSelectedCamera}
                />
            </div>

            <div className="submit-row">
                <input type="number" className="reference-input"
                       id="reference" min="0"
                       value={referenceValue}
                       onChange={(e) => setReferenceValue(e.target.value)}
                       onKeyDown={(e) => {
                           if (e.key === '-' || e.key === '.') {
                               e.preventDefault();
                           }
                       }}
                       placeholder="Expected value (optional)"
                />

                <button className="submit-button"
                        onClick={() => submitCheck()}>Submit
                </button>
                &nbsp;
            </div>

            <p>The image will be analysed and the number of bicycles will be returned.<br></br>
                You may experience some delay in receiving results.
            </p>
            &nbsp;

            {bicycleCount && (
                <div className="results">
                    <p><strong>Detected count:</strong> {bicycleCount.count}</p>
                    {submittedReferenceValue !== null && (
                        <p>Expected count: {submittedReferenceValue}</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default ImageUploader;