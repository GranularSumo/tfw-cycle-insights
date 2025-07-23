import { useContext, useEffect, useState } from "react";
import { StationsContext } from "../../contexts/StationsContext";
import DropdownFilter from "../DropdownFilter/DropdownFilter";

function StationManager () {
    const { stations } = useContext(StationsContext);
    const [selectedId, setSelectedId] = useState(null);
    const [authorities, setAuthorities] = useState([]);
    const [formData, setForm] = useState({
    name: "",
    capacity: "",
    localAuthorityId: "",
    });

    const selectedStation = stations.find((s) => s.id === selectedId);

    useEffect(() => {
        if (selectedStation) {
        setForm({
        name: selectedStation.name,
        capacity: selectedStation.capacity.toString(),
        localAuthorityId: selectedStation.localAuthorityId.toString(),
    });
    } else {
        setForm({ name: "", capacity: "", localAuthorityId: "" });
        }
    }, [selectedId]);

    useEffect(() => {
      fetch("http://localhost:8080/api/localAuthorities")
        .then((res) => res.json())
        .then((data) => setAuthorities(data))
        .catch((err) => console.error("Failed to get local authorities:", err));
    }, []);
    

    const handleChange = (e) =>
    setForm({ ...formData, [e.target.name]: e.target.value });

    const handleAdd = async () => {
    await fetch("http://localhost:8080/api/stations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({...formData, capacity: parseInt(formData.capacity),
        localAuthorityId: parseInt(formData.localAuthorityId),
        }),
    });
    console.log("station added")
    alert(formData.name + " successfully added")
    };

    const handleUpdate = async () => {
        if (!selectedId) return;
        await fetch(`http://localhost:8080/api/stations/${selectedId}`, {
            method: "PUT", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({...formData, capacity: parseInt(formData.capacity),
            localAuthorityId: parseInt(formData.localAuthorityId),
        }),
    });
    console.log("station updated")
    alert(formData.name + " successfully updated")
    };

    const handleDelete = async () => {
        if (!selectedId) return;
        await fetch(`http://localhost:8080/api/stations/${selectedId}`, {
            method: "DELETE",
        });
      console.log("station deleted")
      alert(formData.name + " successfully removed")
    };

    return (
        <div>
            <h2>Station Manager</h2>
            {/*Integrating the dropdown filter from image upload*/}
            <DropdownFilter
              filterType="Station" options={[{ id: null, name: "-- Add new --" }, ...stations]}
              selectedOption={stations.find(s => s.id === selectedId) || { name: "Select Station" }}
              onSelect={(option) => {setSelectedId(option.id);
                if (option.id != null) {
                  const s = stations.find(s => s.id === option.id);
                  setForm({
                    name: s?.name || "", capacity: s?.capacity || "",
                    localAuthorityId: s?.localAuthorityId || ""
                    });
                } else {
                  setForm({ name: "", capacity: "", localAuthorityId: "" });
                }
              }}
              />
            &nbsp;
            <p>Add new station details below, or select a station to populate the data.</p>
            &nbsp;
        <div>
        <input type="text" name="name" placeholder="Station Name"
          value={formData.name}
          onChange={handleChange}
        />
        <input type="number" name="capacity" placeholder="Capacity"
          value={formData.capacity}
          onChange={handleChange}
        />
        <select name="localAuthorityId"
          value={formData.localAuthorityId}
          onChange={handleChange}>
          <option value="">Select Local Authority</option>
            {authorities.map((auth) => (
            <option key={auth.id} value={auth.id}>
            {auth.name}
          </option>
          ))}
        </select>
      </div>
      &nbsp;
      <div>
        <button onClick={handleAdd}>Add</button>
        <button onClick={handleUpdate} disabled={!selectedId}>Update</button>
        <button onClick={handleDelete} disabled={!selectedId}>Delete</button>
      </div>
    </div>
  );
};

export default StationManager;
