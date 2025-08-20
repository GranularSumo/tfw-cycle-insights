import React, {
  useState,
  useMemo,
  useEffect,
  useContext,
  useCallback,
} from "react";
import ReportFilter from "../../components/ReportPageGeneration/reportFilter.jsx";
import ReportFilterSummary from "../../components/ReportPageGeneration/reportFilterSummary.jsx";
import FileNameInput from "../../components/Filters/FileNameInput/fileNameInput.jsx";
import ReportGenerator from "../../components/ReportPageGeneration/reportGenerator.jsx";
import { StationsContext } from "../../contexts/StationsContext.js";
import "./reports.css";

export default function ReportsPage() {
  //Get stations list
  const {
    stations,
    loading: stationsLoading,
    error: stationsError,
  } = useContext(StationsContext);

  const [filters, setFilters] = useState({
    stationIds: [],
    metrics: { cameras: true, sensors: false },
    dateRange: { start: new Date(), end: new Date() },
  });

  const handleFilterChange = useCallback(
    (key, value) => setFilters((f) => ({ ...f, [key]: value })),
    [],
  );

  //Generate default filename
  const defaultName = useMemo(() => {
    const s = filters.dateRange.start.toISOString().slice(0, 10);
    const e = filters.dateRange.end.toISOString().slice(0, 10);
    return `station_${s}_to_${e}`;
  }, [filters.dateRange]);

  //Let user edit filename
  const [fileName, setFileName] = useState(defaultName);

  //Keep filename the same unless the user has typed a custom name
  useEffect(() => {
    setFileName((prev) =>
      prev === defaultName || prev.trim() === "" ? defaultName : prev,
    );
  }, [defaultName]);

  // show loading / error states for stations
  if (stationsLoading) {
    return (
      <div className="report-page">
        <div className="reports-header">
          <h1 className="reports-title">Generate Reports</h1>
        </div>
        <div className="reports-content">
          <div className="loading-message">Loading stations…</div>
        </div>
      </div>
    );
  }
  if (stationsError) {
    return (
      <div className="report-page">
        <div className="reports-header">
          <h1 className="reports-title">Generate Reports</h1>
        </div>
        <div className="reports-content">
          <div className="error-message">
            Error loading stations: {stationsError.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="report-page">
      <div className="reports-header">
        <h1 className="reports-title">Generate Reports</h1>
      </div>
      
      <div className="reports-content">
        <div className="report-section filter-options">
          <h2>Filter Options</h2>
          <ReportFilter
            stations={stations}
            filters={filters}
            onFilterChange={handleFilterChange}
          />

          <FileNameInput
              fileName={fileName}
              defaultName={defaultName}
              onFileNameChange={setFileName}
          />
          <ReportGenerator
              filters={filters}
              defaultName={defaultName}
              fileName={fileName}
          />
        </div>

        <div className="report-section summary-section">
          <h2>Filter Summary</h2>
          <ReportFilterSummary stations={stations} filters={filters} />
        </div>

      </div>
    </div>
  );
}
