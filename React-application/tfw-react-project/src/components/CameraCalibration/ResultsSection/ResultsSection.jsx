import styles from './ResultsSection.module.css';

export default function ResultsSection({ calibrationResults }) {
    if (!calibrationResults) return null;

    const { exactMatches, totalImages, countAccuracy, difference } = calibrationResults;
    const accuracyPercent = countAccuracy.toFixed(1);
    const diffAbs = Math.abs(difference);

    let statusMessage = '';
    if (exactMatches !== totalImages) {
        if (difference < 0) {
            statusMessage = `This camera under-reported by ${diffAbs} bike${diffAbs !== 1 ? 's' : ''}. Results from this camera may be inconsistent.`;
        } else if (difference > 0) {
            statusMessage = `This camera over-reported by ${diffAbs} bike${diffAbs !== 1 ? 's' : ''}. Results from this camera may be inconsistent.`;
        } else {
            statusMessage = `Counts are fluctuating between images. Results from this camera may be inconsistent.`;
        }
    }

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <h3>Calibration Results</h3>
            </div>

            <div className={styles.body}>
                {statusMessage && (
                    <p className={styles.statusMessage}>
                        {statusMessage}
                    </p>
                )}
                <p>
                    <strong>{exactMatches}</strong> of <strong>{totalImages}</strong> images were identified correctly.
                </p>
                <p>
                    <strong>Accuracy:</strong> {accuracyPercent}%
                </p>



                <p className={styles.note}>
                    The optimal settings have been automatically applied to this camera.
                </p>
            </div>
        </div>
    );
}
