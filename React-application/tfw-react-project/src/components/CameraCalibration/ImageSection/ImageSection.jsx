import React from 'react';
import ImageCard from "../ImageCard/ImageCard.jsx";
import styles from "./ImageSection.module.css";

export default function ImageSection({ images, setImages }) {
    if (images.length === 0) return null;

    const handleRemove = (id) => {
        setImages(prev => {
            const removed = prev.find(img => img.id === id);
            if (removed?.preview) {
                URL.revokeObjectURL(removed.preview);
            }
            return prev.filter(img => img.id !== id);
        });
    };

    const handleReferenceChange = (id, referenceValue) => {
        setImages(prev =>
            prev.map(img =>
                img.id === id
                    ? { ...img, referenceValue }
                    : img
            )
        );
    };

    return (
        <div className={styles.imagesSection}>
            <h3>Uploaded Images</h3>
            <div className={styles.imagesGrid}>
                {images.map(image => (
                    <ImageCard
                        key={image.id}
                        image={image}
                        onRemove={() => handleRemove(image.id)}
                        onReferenceChange={(e) => handleReferenceChange(image.id, e.target.value)}
                    />
                ))}
            </div>
        </div>
    );
}
