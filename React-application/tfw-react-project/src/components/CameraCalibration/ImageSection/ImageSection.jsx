import React, { useState } from 'react';
import ImageCard from "../ImageCard/ImageCard.jsx";
import styles from "./ImageSection.module.css";
import { AnimatePresence, motion } from "motion/react";

export default function ImageSection({ images, setImages }) {
    const [pendingRemovals, setPendingRemovals] = useState(new Set());

    const visibleImages = images.filter(image => !pendingRemovals.has(image.id));

    if (images.length === 0) return null;

    const handleRemove = (id) => {
        setPendingRemovals(prev => new Set(prev).add(id));

        setTimeout(() => {
            setImages(prev => {
                const removed = prev.find(img => img.id === id);
                if (removed?.preview) {
                    URL.revokeObjectURL(removed.preview);
                }
                return prev.filter(img => img.id !== id);
            });

            setPendingRemovals(prev => {
                const newSet = new Set(prev);
                newSet.delete(id);
                return newSet;
            });
        }, 300);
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
                <AnimatePresence>
                    {visibleImages.map(image => (
                        <motion.div
                            key={image.id}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <ImageCard
                                image={image}
                                onRemove={() => handleRemove(image.id)}
                                onReferenceChange={(e) => handleReferenceChange(image.id, e.target.value)}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
