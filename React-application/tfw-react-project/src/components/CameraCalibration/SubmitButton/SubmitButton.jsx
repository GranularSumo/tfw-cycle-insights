import styles from './SubmitButton.module.css';
import { motion } from 'motion/react'

export default function SubmitButton(
    {
        submitCalibration,
        isSubmitting,
        uploadedImages
    }) {
    return (
        <div className={styles.submitSection}>
            <button
                onClick={submitCalibration}
                disabled={isSubmitting || uploadedImages.length === 0}
                  className={`${styles.submitButton} ${ (isSubmitting || uploadedImages.length === 0) ? styles.disabled : '' }`.trim()}
            >
                {isSubmitting ? (
                    <span className={styles.loading}>
                        <motion.div className={styles.spinner} animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear"}}></motion.div>
                        Calibrating...
                    </span>
                ) : (
                    'Start Calibration'
                )}
            </button>
        </div>
    )

}