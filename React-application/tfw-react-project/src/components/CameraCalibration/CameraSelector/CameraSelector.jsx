import React, { useContext, useState, useEffect } from 'react';
import { StationsContext } from '../../../contexts/StationsContext';
import DropdownFilter from '../../DropdownFilter/DropdownFilter.jsx';
import styles from './CameraSelector.module.css';

export default function CameraSelector({ onChange }) {
    const { stations } = useContext(StationsContext);
    const [filterType, setFilterType] = useState('Station');
    const [selectedTrain, setSelectedTrain] = useState(null);
    const [selectedStation, setSelectedStation] = useState(null);
    const [selectedCamera, setSelectedCamera] = useState(null);

    const [trains] = useState([]);

    const cameraOptions = filterType === 'Station'
        ? (selectedStation?.cameraIds || [])
        : trains.map(t => t.id);

    useEffect(() => {
        if (selectedCamera) {
            onChange({ cameraId: selectedCamera, sourceType: filterType });
        }
    }, [selectedCamera, filterType, onChange]);

    useEffect(() => {
        if (!selectedCamera) {
            onChange({ cameraId: null, sourceType: filterType });
        }
    }, [filterType]);

    return (
        <div className={styles.selectionSection}>
            <h3>Select Location and Camera</h3>
            <div className={styles.selectionControls}>
                {/*<div className={styles.filterButtons}>*/}
                {/*    {['Train', 'Station'].map(type => (*/}
                {/*        <button*/}
                {/*            key={type}*/}
                {/*            data-active={filterType === type}*/}
                {/*            className={styles.filterButton}*/}
                {/*            onClick={() => {*/}
                {/*                setFilterType(type);*/}
                {/*                setSelectedCamera(null);*/}
                {/*                if (type === 'Train') setSelectedStation(null);*/}
                {/*                else setSelectedTrain(null);*/}
                {/*            }}*/}
                {/*        >*/}
                {/*            {type}*/}
                {/*        </button>*/}
                {/*    ))}*/}
                {/*</div>*/}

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

                <DropdownFilter
                    filterType="Camera"
                    options={cameraOptions}
                    selectedOption={selectedCamera}
                    onSelect={setSelectedCamera}
                />
            </div>
        </div>
    );
}
