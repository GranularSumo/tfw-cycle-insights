import { useContext, useEffect, useState } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import DropdownFilter from "../DropdownFilter/DropdownFilter";
import "./StationManager.css";

function StationManager() {
  const { stations, refreshStations } = useContext(StationsContext);
  const [selectedId, setSelectedId] = useState(null);
  const [authorities, setAuthorities] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setForm] = useState({
    name: "",
    capacity: "",
    localAuthorityId: "",
  });

  const [errors, setErrors] = useState({});
  const selectedStation = stations.find((s) => s.id === selectedId);

  useEffect(() => {
    if (selectedStation && !isAdding) {
      setForm({
        name: selectedStation.name,
        capacity: selectedStation.capacity.toString(),
        localAuthorityId: selectedStation.localAuthorityId.toString(),
      });
    } else if (isAdding) {
      setForm({ name: "", capacity: "", localAuthorityId: "" });
    }
    setErrors({});
  }, [selectedStation, isAdding]);

  useEffect(() => {
    fetch("/api/localAuthorities")
      .then((res) => res.json())
      .then((data) => setAuthorities(data))
      .catch((err) => console.error("Failed to get local authorities:", err));
  }, []);

  const handleChange = (e) => {
    setForm({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validateForm = (isUpdate = false, setErrorsFlag = false) => {
    const newErrors = {};
    const trimmedName = formData.name.trim();

    // Name validation
    if (!trimmedName) {
      newErrors.name = "Station name must be provided";
      //Can't have duplicate names when adding
    } else if (!isUpdate) {
      const existingStation = stations.find(
        (s) => s.name.toLowerCase() === trimmedName.toLowerCase(),
      );
      if (existingStation) {
        newErrors.name = "Station already exists";
      }
      // Can't have duplicate names, but can edit the name of the current station
    } else {
      const existingStation = stations.find(
        (s) =>
          s.name.toLowerCase() === trimmedName.toLowerCase() &&
          s.id !== selectedId,
      );
      if (existingStation) {
        newErrors.name = "Station already exists";
      }
    }

    // Capacity validation
    if (!formData.capacity || formData.capacity.toString().trim() === "") {
      newErrors.capacity = "Capacity must be provided";
    } else if (isNaN(formData.capacity) || parseInt(formData.capacity) < 0) {
      newErrors.capacity = "Capacity must be a positive number";
    }

    // Local Authority validation
    if (!formData.localAuthorityId || formData.localAuthorityId === "") {
      newErrors.localAuthorityId = "Local Authority must be provided";
    } else {
      const authorityExists = authorities.find(
        (auth) => auth.id.toString() === formData.localAuthorityId.toString(),
      );
      if (!authorityExists) {
        newErrors.localAuthorityId = "Local Authority does not exist";
      }
    }

    if (setErrorsFlag) {
      setErrors(newErrors);
    }

    return Object.keys(newErrors).length === 0;
  };

  const validForAdd = () => {
    if (!isAdding) return false;

    const trimmedName = formData.name.trim();
    if (!trimmedName) return false;
    const existingStation = stations.find(
      (s) => s.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (existingStation) return false;

    if (
      !formData.capacity ||
      formData.capacity.toString().trim() === "" ||
      isNaN(formData.capacity) ||
      parseInt(formData.capacity) <= 0
    ) {
      return false;
    }
    if (!formData.localAuthorityId || formData.localAuthorityId === "")
      return false;

    const authorityExists = authorities.find(
      (auth) => auth.id.toString() === formData.localAuthorityId.toString(),
    );
    if (!authorityExists) return false;

    return true;
  };
  const validForUpdate = () => {
    if (!selectedId || !selectedStation || isAdding) return false;
    // Changes must be made for update to trigger
    const hasChanges =
      formData.name.trim() !== selectedStation.name ||
      parseInt(formData.capacity) !== selectedStation.capacity ||
      parseInt(formData.localAuthorityId) !== selectedStation.localAuthorityId;
    if (!hasChanges) return false;
    return validateForm(true, false);
  };

  const handleAdd = async () => {
    if (!validateForm(false, true)) {
      alert("Please address issues before adding");
      return;
    }

    try {
      const res = await fetch("/api/stations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          capacity: parseInt(formData.capacity),
          localAuthorityId: parseInt(formData.localAuthorityId),
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to add");
      }
      console.log("station added");
      alert(formData.name.trim() + " successfully added");
      await refreshStations();
      setForm({ name: "", capacity: "", localAuthorityId: "" });
      setErrors({});
      setIsAdding(false);
    } catch (err) {
      console.error(err);
      alert("Failed to add");
    }
  };

  const handleAddNewButton = () => {
    setIsAdding(true);
    setSelectedId(null);
    setForm({ name: "", capacity: "", localAuthorityId: "" });
    setErrors({});
  };
  
  const handleStationSelect = (option) => {
    setSelectedId(option.id);
    setIsAdding(false);
    if (option.id != null) {
      const s = stations.find((s) => s.id === option.id);
      setForm({
        name: s?.name || "",
        capacity: s?.capacity?.toString() || "",
        localAuthorityId: s?.localAuthorityId?.toString() || "",
      });
    }
    setErrors({});
  };

  const handleUpdate = async () => {
    if (!selectedId) {
      alert("No station selected");
      return;
    }
    if (!selectedStation) {
      alert("Station does not exist");
      return;
    }
    if (!validateForm(true, true)) {
      alert("Please address issues before updating");
      return;
    }

    try {
      const res = await fetch(
        `/api/stations/${selectedId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            name: formData.name.trim(),
            capacity: parseInt(formData.capacity),
            localAuthorityId: parseInt(formData.localAuthorityId),
          }),
        },
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to update");
      }
      console.log("station updated");
      alert(formData.name.trim() + " successfully updated");
      await refreshStations();
    } catch (err) {
      console.error(err);
      alert("Failed to update");
    }
  };

  const handleDelete = async () => {
    if (!selectedId) {
      alert("No station selected");
      return;
    }
    if (!selectedStation) {
      alert("Station does not exist");
      return;
    }
    // Ask for confirmation before deleting
    if (
      !window.confirm(`Please confirm removal of "${selectedStation.name}"`)
    ) {
      return;
    }

    try {
      const res = await fetch(
        `/api/stations/${selectedId}`,
        {
          method: "DELETE",
        },
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete");
      }

      console.log("station deleted");
      alert(selectedStation.name + " successfully removed");
      setSelectedId(null);
      await refreshStations();
      setForm({ name: "", capacity: "", localAuthorityId: "" });
      setErrors({});
      setIsAdding(false);
    } catch (err) {
      console.error(err);
      alert("Failed to delete: " + err.message);
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setSelectedId(null);
    setForm({ name: "", capacity: "", localAuthorityId: "" });
    setErrors({});
  };

  return (
    <div className="station-manager">
      <h2>Station Manager</h2>
      
      <div className="station-selection-area">
        <DropdownFilter
          filterType="Station"
          options={stations}
          selectedOption={
            stations.find((s) => s.id === selectedId) || {
              name: isAdding ? "Adding new station" : "Select Station",
            }
          }
          onSelect={handleStationSelect}
          disabled={isAdding}
        />
        
        <button
          className="add-new-station-btn"
          onClick={handleAddNewButton}
          disabled={isAdding}
        >
          Add New Station
        </button>
      </div>
  
      <p>
        {isAdding ? (
          <>
            Fill in the form below to create a new station.
            <br />
            <em>(Please note that duplicate names are disallowed.)</em>
          </>
        ) : selectedId ? (
          <>
            Update or delete the selected station.
            <br />
          </>
        ) : (
          <>
            Select a station to update/delete, or click "Add New Station" to create one.
            <br />
            <em>(Please note that duplicate names are disallowed.)</em>
          </>
        )}
      </p>
  
      {/* Only show form if adding or station selected */}
      {(isAdding || selectedId) && (
        <>
          &nbsp;
          <div className="input-row">
            <div className="input-field">
              <input
                type="text"
                name="name"
                placeholder="Station Name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? "error" : ""}
              />
              {errors.name && <div className="error-message">{errors.name}</div>}
            </div>

            <div className="input-field">
              <input
                type="number"
                name="capacity"
                placeholder="Capacity"
                value={formData.capacity}
                onChange={handleChange}
                min="0"
                className={errors.capacity ? "error" : ""}
              />
              {errors.capacity && (
                <div className="error-message">{errors.capacity}</div>
              )}
            </div>

            <div className="input-field">
              <select
                name="localAuthorityId"
                value={formData.localAuthorityId}
                onChange={handleChange}
                className={errors.localAuthorityId ? "error" : ""}
              >
                <option value="">Select Local Authority</option>
                {authorities.map((auth) => (
                  <option key={auth.id} value={auth.id}>
                    {auth.name}
                  </option>
                ))}
              </select>
              {errors.localAuthorityId && (
                <div className="error-message">{errors.localAuthorityId}</div>
              )}
            </div>
          </div>
          &nbsp;
          
          <div className="button-row">
            {isAdding ? (
              <>
                <button onClick={handleAdd} disabled={!validForAdd()} className="add-button">
                  Add
                </button>
                <button onClick={handleCancel} className="cancel-button">
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button onClick={handleUpdate} disabled={!validForUpdate()} className="update-button">
                  Update
                </button>
                <button onClick={handleDelete} disabled={!selectedId} className="delete-button">
                  Delete
                </button>
                <button onClick={handleCancel} className="cancel-button">
                  Clear Selection
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default StationManager;
