import styles from './ResultsSection.module.css';

export default function ResultsSection({ calibrationResults }) {
    if (!calibrationResults) return null;

    return (
        <div className={styles.resultsSection}>
            <h3>Calibration Complete</h3>
            <div className={styles.resultsContent}>
                <p><strong>Optimal Settings Found:</strong></p>

                <pre className={styles.resultsData}>
                    {JSON.stringify(calibrationResults, null, 2)}
                </pre>
            </div>
        </div>
    )
}