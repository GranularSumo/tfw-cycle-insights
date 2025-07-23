import { useRef, useState } from "react";
import styles from './FileUploadArea.module.css';

export default function FileUploadeArea(
    {
        onFilesAdded,
        canAddMore,
        maxImages,
        uploadedCount
    }) {
    const fileInput = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleFiles = files => onFilesAdded(files);

    const onFileChange = e => handleFiles(e.target.files);
    const onDrop = e => {
        e.preventDefault();
        setIsDragOver(false);
        handleFiles(e.dataTransfer.files);
    }
    const onDragOver = e => {
        e.preventDefault();
        setIsDragOver(true);
    }
    const onDragLeave = () => setIsDragOver(false);

    const cx = (...classNames) => classNames.filter(Boolean).join(' ');

    if (!canAddMore) return null;

    return (
        <div className={styles.uploadSection}>
            <input
                type="file"
                accept="image/png, image/jpeg"
                ref={fileInput}
                onChange={onFileChange}
                multiple
                style={{ display: 'none' }}
            />
            <div
                className={cx(styles.dropZone, isDragOver && styles.dragOver)}
                onClick={() => fileInput.current.click()}
                onDragOver={onDragOver}
                onDragEnter={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
            >
                <div className={styles.uploadContent}>
                    <div className={styles.uploadIcon}>📁</div>
                    <p className={styles.uploadText}>
                        <span className={styles.highlight}>Choose images</span> or drag them here
                    </p>
                    <p className={styles.uploadText}>
                        PNG or JPEG, up to {maxImages} ({uploadedCount}/{maxImages} uploaded)
                    </p>
                </div>
            </div>
        </div>
    );

}




