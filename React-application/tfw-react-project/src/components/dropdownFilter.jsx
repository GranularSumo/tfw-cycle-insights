import React, { useState } from 'react';
import '../css/dropdownFilter.css';

function DropdownFilter({ filterType, options, onSelect, selectedOption }) {
    const [isOpen, setIsOpen] = useState(false);

    const toggleDropdown = () => setIsOpen(prev => !prev);
    const select = (option) => {
        onSelect(option);
        setIsOpen(false);
    };

    return (
        <div className="filter-dropdown">
            <button className="dropdown-toggle" onClick={toggleDropdown}>
            {selectedOption ? (selectedOption.name || selectedOption.id) : `Select ${filterType}`}
            </button>
            {isOpen && (
                <ul className="dropdown-menu">
                    {options.map((option, index) => (
                        <li key={index} onClick={() => select(option)}>
                            {option.name || option.id || JSON.stringify(option)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default DropdownFilter;
