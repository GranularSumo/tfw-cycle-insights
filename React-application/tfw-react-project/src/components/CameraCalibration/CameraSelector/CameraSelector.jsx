import DropdownFilter from "../../DropdownFilter/DropdownFilter.jsx";
import styles from "./CameraSelector.module.css";

export default function CameraSelector(
    {
        cameraOptions,
        setFilterType,
        filterType,
        setSelectedCamera,
        trains,
        stations,
        selectedTrain,
        selectedStation,
        setSelectedStation,
        setSelectedTrain,
        selectedCamera
    }) {
    return (
        <div className={styles.selectionSection}>
            <h3>Select Location and Camera</h3>
            <div className={styles.selectionControls}>
                <div className={styles.filterButtons}>

                    <button
                        data-active={filterType === 'Train'}
                        className={styles.filterButton}
                        onClick={() => {
                            setFilterType('Train');
                            setSelectedCamera(null);
                        }}
                    >
                        Train
                    </button>
                    <button
                        data-active={filterType === 'Station'}
                        className={styles.filterButton}
                        onClick={() => {
                            setFilterType('Station');
                            setSelectedCamera(null);
                        }}
                    >
                        Station
                    </button>
                </div>

                <div className={styles.dropdownContainer} >
                    <DropdownFilter
                        filterType={filterType}
                        options={filterType === 'Train' ? trains : stations}
                        selectedOption={filterType === 'Train' ? selectedTrain : selectedStation}
                        onSelect={opt => {
                            if (filterType === 'Train') {
                                setSelectedTrain(opt);
                                setSelectedStation(null);
                            } else {
                                setSelectedStation(opt);
                                setSelectedTrain(null);
                            }
                            setSelectedCamera(null);
                        }}
                    />
                </div>

                <div className={styles.dropdownContainer} >
                    <DropdownFilter
                        filterType="Camera"
                        options={cameraOptions}
                        selectedOption={selectedCamera}
                        onSelect={setSelectedCamera}
                    />
                </div>
            </div>

        </div>
    )
}




