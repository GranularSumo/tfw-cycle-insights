import React from "react";

export default function ({fileName, defaultName, onFileChange}) {
    return (
        <div className="filename-imput">
            <label> File name:
            <input
                type="text"
                value={fileName}
                maxLength={20}
                onChange={e => onFileChange(e.target.value)}
            />
            </label>
        </div>
    );
}