import { useEffect, useRef, useState, useContext } from 'react';
import uploadIcon from '../../assets/upload_photo_icon.svg';
import DropdownFilter from '../DropdownFilter/DropdownFilter.jsx';
import { StationsContext } from '../../contexts/StationsContext.js';
import './ImageUpload.css';

function ImageUploader() {
  const fileInput = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [filterType, setFilterType] = useState('Train');

  const [trains, setTrains] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [selectedCamera, setSelectedCamera] = useState(null);
  const { stations } = useContext(StationsContext);
  const [bicycleCount, setBicycleCount] = useState(null);

  const [uploadResult, setUploadResult] = useState(null);

  const sendImage = async file => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('stationId', selectedStation?.id);
    formData.append('cameraId', selectedCamera);

    try {
      const res = await fetch('/api/uploadImage', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');
      const count = await res.json();
      setBicycleCount(count);
    } catch (e) {
      console.error('Upload error:', e);
    }
  };

  const handleFile = file => file && sendImage(file);
  const onFileChange = e => handleFile(e.target.files[0]);
  const onDrop = e => { e.preventDefault(); setIsDragOver(false); handleFile(e.dataTransfer.files[0]); };
  const onDragOver = e => { e.preventDefault(); setIsDragOver(true); };
  const onDragLeave = () => setIsDragOver(false);

  // derive camera options: from station when Station selected, otherwise from fetched cameras
  const cameraOptions = filterType === 'Station'
    ? (selectedStation?.cameraIds || [])
    : cameras.map(cam => cam.id);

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
        className={`drop-zone ${isDragOver && 'is-dragover'}`}
        onClick={() => fileInput.current.click()}
        onDragOver={onDragOver}
        onDragEnter={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <img src={uploadIcon} alt="Upload icon" />
        <p><strong>Choose an image</strong> or drag one here.</p>
      </div>

      <div className="filter-row">
        <div className="filter-buttons">
          <button
            className={filterType === 'Train' ? 'active' : ''}
            onClick={() => { setFilterType('Train'); setSelectedCamera(null); }}
          >Train</button>
          <button
            className={filterType === 'Station' ? 'active' : ''}
            onClick={() => { setFilterType('Station'); setSelectedCamera(null); }}
          >Station</button>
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
      </div>

      <div className="camera-dropdown">
        <DropdownFilter
          filterType="Camera"
          options={cameraOptions}
          selectedOption={selectedCamera}
          onSelect={setSelectedCamera}
        />
      </div>


    </div>
  );
}

export default ImageUploader;