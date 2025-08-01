import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import styles from './ProgressBar.module.css';

export default function ProgressBar({ isVisible, totalImages, onComplete }) {
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState('');
    const [timeRemaining, setTimeRemaining] = useState('');

    console.log('ProgressBar render:', { isVisible, totalImages, progress });

    useEffect(() => {
        if (!isVisible) {
            setProgress(0);
            setCurrentStep('');
            setTimeRemaining('');
            return;
        }

        const totalCombinations = 36;
        const estimatedTimePerImage = 2.2;
        const totalEstimatedTime = totalCombinations * totalImages * estimatedTimePerImage;

        let currentProgress = 0;
        const startTime = Date.now();

        const updateProgress = () => {
            const elapsed = (Date.now() - startTime) / 1000;
            currentProgress = Math.min((elapsed / totalEstimatedTime) * 100, 95);

            setProgress(currentProgress);

            if (currentProgress < 15) {
                setCurrentStep('Initializing calibration...');
            } else if (currentProgress < 30) {
              setCurrentStep('Checking for optimal image size...')
            } else if (currentProgress < 45) {
                setCurrentStep('Testing parameter combinations...');
            } else if (currentProgress < 60) {
                setCurrentStep('adjusting confidence thresholds...')
            } else if (currentProgress < 75) {
                setCurrentStep('Optimizing detection settings...');
            } else {
                setCurrentStep('Finalizing calibration results...');
            }

            const remainingTime = Math.max(0, totalEstimatedTime - elapsed);
            const minutes = Math.floor(remainingTime / 60);
            const seconds = Math.floor(remainingTime % 60);

            if (minutes > 0) {
                setTimeRemaining(`~${minutes}m ${seconds}s remaining`);
            } else {
                setTimeRemaining(`~${seconds}s remaining`);
            }
        };

        updateProgress();
        const interval = setInterval(updateProgress, 500);

        return () => clearInterval(interval);
    }, [isVisible, totalImages]);

    useEffect(() => {
        if (!isVisible && progress > 0) {
            setProgress(100);
            setCurrentStep('Calibration complete!');
            setTimeRemaining('');
            setTimeout(() => {
                onComplete?.();
            }, 500);
        }
    }, [isVisible, progress, onComplete]);

    return (
        <motion.div
            className={styles.progressContainer}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
        >
            <div className={styles.progressInfo}>
                <div className={styles.stepText}>{currentStep}</div>
                <div className={styles.timeText}>{timeRemaining}</div>
            </div>

            <div className={styles.progressBarWrapper}>
                <motion.div
                    className={styles.progressBar}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                />
            </div>

            <div className={styles.processingDetails}>
                Processing {totalImages} images across 36 parameter combinations
            </div>
        </motion.div>
    );
}
