import React, {useEffect, useState, useContext} from 'react';
import {StationsContext} from '../../../contexts/StationsContext.js';
import './stationFilter.css';

export default function StationFilter({selectedIds, onChange, onClose}) {
    const { stations } = useContext(StationsContext);
    const [options, setOptions] = useState([]);
    const [sortAsc, setSortAsc] = useState(true);

    useEffect(() => {
        if (options.length === 0 && selectedIds.length > 0) {
            setOptions(selectedIds.map(Number));
        }
    }, [selectedIds]);

    const toggleStation = (id) => {
        id = Number(id);
        setOptions(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const toggleAll = () => {
        const allIds = stations.map(s => s.id);
        const isAllSelected = options.length === allIds.length;
        setOptions(isAllSelected ? [] : allIds);
    };

    //Deselect all selected options
    const clearAll = () => {
        setOptions([]);
    };

    const applySelection = () => {
        onChange(options);
        onClose();
    };

    //Sorts stations names ot A-Z
    const sortedStations = [...stations].sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        return sortAsc ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    });

    return (
        <div className="modal-overlay">
            <div className="modal">
                <div className="modal-header">
                    <h3>Select Stations</h3>
                    <button onClick={toggleAll}>Select All</button>
                    <button onClick={clearAll}>Clear All</button>
                    <button onClick={() => setSortAsc(!sortAsc)}>
                        Sort {sortAsc ? 'Z–A' : 'A–Z'}
                    </button>
                    <button onClick={onClose}>X</button>
                </div>
                <div className="station-grid">
                    {sortedStations.map(station => (
                        <label key={station.id} className="station-option">
                            <input
                                type="checkbox"
                                value={station.id}
                                checked={options.includes(Number(station.id))}
                                onChange={() => toggleStation(station.id)}
                            />
                            {station.name}
                        </label>
                    ))}
                </div>
                <div className="modal-footer">
                    <button onClick={applySelection}>Apply</button>
                </div>
            </div>
        </div>
    );
}