import React, { useRef, useState } from 'react';
import Compressor from 'compressorjs';
import styles from './FileUploadArea.module.css';

export default function FileUploadArea(
    {
        maxImages,
        uploadedCount,
        onImageAdded
    }) {

    const fileInputRef = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const MAX_SIZE_MB = 1;
    const QUALITY = 0.95;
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
                success(result) {
                    console.log(
                        `Compressed ${file.name} → ${(result.size / 1e6).toFixed(2)} MB`
                    );
                    resolve(result);
                },
                error(err) {
                    console.error('Compression failed; using original', err);
                    resolve(file);
                },
            });
        });

    const processFiles = async (fileList) => {
        const toProcess = Array.from(fileList).slice(
            0,
            maxImages - uploadedCount
        );
        for (const file of toProcess) {
            if (!file.type.startsWith('image/')) continue;
            const compressed = await compressIfNeeded(file);
            const id = Date.now() + Math.random();
            const preview = URL.createObjectURL(compressed);
            onImageAdded({
                id,
                file: compressed,
                name: file.name,
                preview,
                referenceValue: '',
            });
        }
    };

    const handleFileChange = (e) => processFiles(e.target.files);
    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        processFiles(e.dataTransfer.files);
    };
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };
    const handleDragLeave = () => setIsDragOver(false);

    if (uploadedCount >= maxImages) return null;

    return (
        <div className={styles.uploadSection}>
            <input
                type="file"
                accept="image/png, image/jpeg"
                multiple
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />

            <div
                className={`${styles.dropZone} ${
                    isDragOver ? styles.dragOver : ''
                }`}
                onClick={() => fileInputRef.current.click()}
                onDragOver={handleDragOver}
                onDragEnter={handleDragOver}
                onDrop={handleDrop}
                onDragLeave={handleDragLeave}
            >
                <div className={styles.uploadContent}>
                    <div className={styles.uploadIcon}>📁</div>
                    <p>
                        <span className={styles.highlight}>Choose images</span> or drag
                        them here
                    </p>
                    <p>
                        PNG or JPEG, up to {maxImages} ({uploadedCount}/{maxImages}{' '}
                        uploaded)
                    </p>
                </div>
            </div>
        </div>
    );
}
