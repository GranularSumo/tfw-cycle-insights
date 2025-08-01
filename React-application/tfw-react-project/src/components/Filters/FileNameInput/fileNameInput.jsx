import React from "react";
import './fileNameInput.css';

export default function FileNameInput({fileName, defaultName, onFileNameChange}) {
    return (
        <div className="filename-input">
            <label> File name:
                <div className="filename-wrapper">
                    <input
                        type="text"
                        value={fileName}
                        placeholder={defaultName.replace('.csv', '')}
                        maxLength={30}
                        onChange={e => onFileNameChange(e.target.value)}
                    />
                    <span className="file-extension">.csv</span>
                </div>
            </label>
        </div>
);
}