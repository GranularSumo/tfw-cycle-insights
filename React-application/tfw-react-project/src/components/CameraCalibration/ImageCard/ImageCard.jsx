import styles from './ImageCard.module.css';

export default function ImageCard({ image, onRemove, onReferenceChange }) {
    return (
        <div className={styles.imageCard}>
            <div className={styles.imagePreview}>
                <img src={image.preview} alt={image.name} />
                <button onClick={() => onRemove(image.id)} className={styles.removeButton}>×</button>
            </div>
            <div className={styles.imageDetails}>
                <p className={styles.imageName} title={image.name}>{image.name}</p>
                <div className={styles.referenceInputContainer}>
                    <label>Reference Value (Expected Count)</label>
                    <input
                        type="number"
                        min="0"
                        value={image.referenceValue}
                        onChange={e => onReferenceChange(image.id, e.target.value)}
                        placeholder="Enter count"
                        className={styles.referenceInput}
                    />
                </div>
            </div>
        </div>
    );
}
