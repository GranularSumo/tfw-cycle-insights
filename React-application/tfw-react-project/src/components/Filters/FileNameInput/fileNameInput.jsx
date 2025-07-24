import React from "react";

export default function ({fileName, defaultName, onFileNameChange}) {
    return (
        <div className="filename-imput">
            <label> File name:
            <input
                type="text"
                value={fileName}
                placeholder={defaultName}
                maxLength={50}
                onChange={e => onFileNameChange(e.target.value)}
            />
            </label>
        </div>
    );
}