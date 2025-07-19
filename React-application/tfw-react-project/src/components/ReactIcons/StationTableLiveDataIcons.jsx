import React from 'react';
import { BsCameraVideoFill } from "react-icons/bs";
import { MdSensors } from "react-icons/md";
import './StationTableLiveDataCollection.css'

export function StationTableLiveDataCollection({hasCameras, hasSensors}) {
    if(hasCameras && hasSensors) {
        return (
          <span className={"station-table-live-icon"}>
              <BsCameraVideoFill title="Cameras" /> <MdSensors title="Sensors"/>
          </span>
        );
    }
    if (hasSensors) {
        return (
            <MdSensors className={"station-table-live-icon"} title="Sensors"/>
        )
    }
    if (hasCameras) {
        return (
            <BsCameraVideoFill className={"station-table-live-icon"} title="Cameras" />
        )
    }
    return <span className="live-data-icon">No devices</span>;
}