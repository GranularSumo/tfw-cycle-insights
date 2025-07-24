import styles from './SubmitButton.module.css';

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
                                <span className={styles.spinner}></span>
                                Calibrating...
                            </span>
                ) : (
                    'Start Calibration'
                )}
            </button>
        </div>
    )

}