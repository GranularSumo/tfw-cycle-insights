import React, { useState } from 'react';
import './DropdownFilter.css';

function DropdownFilter({ filterType, options, onSelect, selectedOption }) {
    const [isOpen, setIsOpen] = useState(false);

    const toggleDropdown = () => setIsOpen(prev => !prev);
    const select = (option) => {
        onSelect(option);
        setIsOpen(false);
    };

    const getLabel = option => {
        if (option == null) return null;
        return typeof option === 'object' ? 
            (option.name ?? option.id ?? JSON.stringify(option)) : 
            String(option);
    }

    return (
        <div className="filter-dropdown">
            <button className="dropdown-toggle" onClick={toggleDropdown}>
            {selectedOption ? getLabel(selectedOption) : `Select ${filterType}`}
            </button>
            {isOpen && (
                <ul className="dropdown-menu">
                    {options.map((option, index) => (
                        <li key={index} onClick={() => select(option)}>
                            {getLabel(option)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default DropdownFilter;
