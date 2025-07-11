import { useEffect, useRef, useState } from 'react';
import uploadIcon from '../../assets/upload_photo_icon.svg';
import DropdownFilter from '../DropdownFilter/DropdownFilter.jsx';
import './ImageUpload.css';

function ImageUploader() {
    const fileInput = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [filterType, setFilterType] = useState('Train');
    //Refactored selectedOption to 3 states
    const [trains, setTrains] = useState([])
    const [selectedTrain, setSelectedTrain] = useState(null);
    const [stations, setStations] = useState([]);
    const [selectedStation, setSelectedStation] = useState(null);
    const [cameras, setCameras] = useState([]);
    const [selectedCamera, setSelectedCamera] = useState(null);

    //Result to return
    const [_bicycleCount, setBicycleCount] = useState(null)
    

    useEffect(() => {
        fetch("http://localhost:8080/mockApi/mockStations")
            .then(res => res.json())
            .then(data => setStations(data))
            .catch(err => console.error("Station fetch error:", err));

        fetch("http://localhost:8080/mockApi/mockTrains")
            .then(res => res.json())
            .then(data => setTrains(data))
            .catch(err => console.error("Train fetch error:", err));

        fetch("http://localhost:8080/mockApi/mockCameras")
            .then(res => res.json())
            .then(data => setCameras(data))
            .catch(err => console.error("Camera fetch error:", err));
        },
    []);

    const sendImage = async (file) => {
        const imageData = new FormData();
        imageData.append("image", file);
        imageData.append("stationId", selectedStation.id);
        imageData.append("cameraId", selectedCamera.id)

        try {
            const response = await fetch("http://localhost:8080/uploadImage", {
                method: "POST",
                body: imageData,
            });

            if (!response.ok) {
                throw new Error("Upload error");
            }

            const bicycleCount = await response.json();
            setBicycleCount(bicycleCount);
            console.log("result:", bicycleCount);
        }

        catch (error) {
        console.error("Couldn't upload to backend", error);
        }
    };

    const acceptFile = (file) => {
        if (file) {
            console.log('File selected');
            sendImage(file);
    }
};

    const fileChange = (event) => {
        const file = event.target.files[0];
        acceptFile(file);
};

    const acceptDrop = (event) => {
        event.preventDefault();
        setIsDragOver(false);
        const file = event.dataTransfer.files[0];
        acceptFile(file);
};

    const dragOver = (event) => {
        event.preventDefault();
        setIsDragOver(true);
};

    const endDragOver = () => {
    setIsDragOver(false);
};

return (
    <div className="drop-zone-container">
        <input type="file" accept="image/png, image/jpeg"
        ref={fileInput} onChange={fileChange} style={{ display: 'none' }}/>
    
    <div className={`drop-zone ${isDragOver ? 'is-dragover' : ''}`}
        onClick={() => fileInput.current.click()} onDragOver={dragOver}
        onDragEnter={dragOver} onDragLeave={endDragOver} onDrop={acceptDrop}
    >
    <img src={uploadIcon} alt="upload" />
    <p><strong>Choose an image</strong> or drag one here.</p>
    </div>
    &nbsp;
    <div className="filter-row">
    <div className="filter-buttons">
        <button className={filterType === 'Train' ? 'active' : ''}
            onClick={() => setFilterType('Train')}>Train</button>
        <button className={filterType === 'Station' ? 'active' : ''}
            onClick={() => setFilterType('Station')}>Station</button>
    </div>
    <DropdownFilter filterType={filterType}
        options={filterType === 'Train' ? trains : stations}
        selectedOption={filterType === 'Train' ? selectedTrain : selectedStation}
        onSelect={(option) => {
            if (filterType === 'Train') setSelectedTrain(option);
            else setSelectedStation(option);
        }}
    />
    </div>
    <div className="camera-dropdown">
    <DropdownFilter filterType="Camera"
        options={cameras}
        selectedOption={selectedCamera}
        onSelect={setSelectedCamera}
    />
    </div>
    &nbsp;
    <p>The image will be analysed and the number of bicycles will be returned.</p>
    </div>
    );
}

export default ImageUploader;
