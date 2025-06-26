import React, { useRef } from 'react';
import '../css/imageUpload.css';
import uploadIcon from '../icons/upload_photo_icon.svg';

function ImageUploader() {
    const fileInput = useRef(null);
    
    const handleFile = (event) => {
    const file = event.target.files[0];
    if (file) {
        console.log('File selected');
    }
};

return (
    <div className="drop-zone-container">
        <input type="file" accept="image/png, image/jpeg"
        ref={fileInput} onChange={handleFile} style={{ display: 'none' }}/>
    
    <div className="drop-zone" onClick={() => fileInput.current.click()}>
        <img src={uploadIcon} alt="upload" />
        <p><strong>Choose an image</strong> or drag one here.</p>
    </div>
    <p>The image will be analysed and the number of bicycles will be returned.</p>
    </div>
    );
}

export default ImageUploader;
