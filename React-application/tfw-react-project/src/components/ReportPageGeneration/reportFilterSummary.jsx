import React from 'react';

export default function reportFilterSummary({filter}) {
    const {dateRange} = filter;

    return (
        <div className="criteria-summary">
            <p>
                <strong>Date:</strong> {dateRange.start.toLocaleString()}
                &nbsp;→&nbsp;{dateRange.end.toLocaleString()}
            </p>
        </div>
    );
}
