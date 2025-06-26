import React, { useRef, useState } from 'react';
import '../css/imageUpload.css';
import uploadIcon from '../icons/upload_photo_icon.svg';

function ImageUploader() {
    const fileInput = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const acceptFile = (event) => {
    const file = event.target.files[0];
    if (file) {
        console.log('File selected');
    }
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
        ref={fileInput} onChange={acceptFile} style={{ display: 'none' }}/>
    
    <div className={`drop-zone ${isDragOver ? 'is-dragover' : ''}`}
                onClick={() => fileInput.current.click()}
                onDragOver={dragOver}
                onDragEnter={dragOver}
                onDragLeave={endDragOver}
                onDrop={acceptDrop}
            >
        <img src={uploadIcon} alt="upload" />
        <p><strong>Choose an image</strong> or drag one here.</p>
    </div>
    <p>The image will be analysed and the number of bicycles will be returned.</p>
    </div>
    );
}

export default ImageUploader;
