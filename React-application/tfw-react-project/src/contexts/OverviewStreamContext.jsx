import React, { useEffect, useState, useRef, useContext } from "react";
import { ENDPOINTS } from "../api.js";
import { OverviewStreamContext } from "../hooks/useOverviewStreamContext.jsx";
import { StationsContext } from "./StationsContext.js";

export function OverviewStreamProvider({ children }) {
  const { stations } = useContext(StationsContext);
  
  // Centralized state for all station data
  const [occupiedCount, setOccupiedCount] = useState(null);
  const [stationData, setStationData] = useState(new Map());
  const [snapshotError, setSnapshotError] = useState(null);
  const [streamError, setStreamError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [eventBuffer, setEventBuffer] = useState([]);
  
  const eventSourceRef = useRef(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize all station data on mount
  useEffect(() => {
    if (!stations.length || isInitialized) return;
    
    let isMounted = true;

    const initializeData = async () => {
      try {

        // Load initial data for all stations
        const stationDataPromises = stations.map(async (station) => {
          try {
            const res = await fetch(ENDPOINTS.STATION_CURRENT_USAGE(station.id));
            const usage = await res.json();
            return {
              id: station.id,
              name: station.name,
              capacity: station.capacity,
              usageRate: usage.usageRate ?? 0,
              currentCount: usage.currentCount ?? 0,
              isOverCapacity: station.capacity > 0 && (usage.currentCount ?? 0) >= station.capacity,
              lastUpdated: usage.lastUpdated || new Date().toISOString()
            };
          } catch (error) {
            console.error(`Failed to load data for station ${station.id}:`, error);
            return {
              id: station.id,
              name: station.name,
              capacity: station.capacity,
              usageRate: 0,
              currentCount: 0,
              isOverCapacity: false,
              lastUpdated: new Date().toISOString()
            };
          }
        });

        const stationResults = await Promise.all(stationDataPromises);
        if (isMounted) {
          const dataMap = new Map();
          stationResults.forEach(station => {
            dataMap.set(station.id, station);
          });
          setStationData(dataMap);
          
          // Calculate initial total from all station data
          const initialTotal = Array.from(dataMap.values())
            .reduce((sum, station) => sum + station.currentCount, 0);
          setOccupiedCount(initialTotal);
          
          // Set initial lastUpdate timestamp when data is loaded
          setLastUpdate(Date.now());
          
          setIsInitialized(true);
        }
      } catch (error) {
        console.error("Initial data fetch failed", error);
        if (isMounted) {
          setSnapshotError(error);
        }
      }
    };

    initializeData();

    return () => {
      isMounted = false;
    };
  }, [isInitialized, stations]);

  // SSE connection
  useEffect(() => {

    let isMounted = true;

    if (typeof EventSource === "function") {
      const url = ENDPOINTS.OVERVIEW_STREAM();
      const es = new EventSource(url);
      eventSourceRef.current = es;

      es.onopen = () => {
        console.log("[SSE] connected to ", url);
        setStreamError(null);
      };

      const handleSSEEvent = (eventData) => {
        const { stationId, count } = eventData;
        
        // Skip SSE initial events since we calculate from station data
        if (stationId === null) {
          return;
        }

        // Update occupied count
        if (typeof count === "number") {
          setLastUpdate(Date.now());
        }
        
        // Update specific station data
        if (stationId) {
          setStationData((prevData) => {
            const newData = new Map(prevData);
            const existingStation = newData.get(stationId);
            if (existingStation) {
              const updatedCount = count;
              const updatedUsageRate = existingStation.capacity > 0 ? updatedCount / existingStation.capacity : 0;
              const updatedIsOverCapacity = existingStation.capacity > 0 && updatedCount >= existingStation.capacity;
              
              const updatedStation = {
                ...existingStation,
                currentCount: updatedCount,
                usageRate: updatedUsageRate,
                isOverCapacity: updatedIsOverCapacity,
                lastUpdated: new Date().toISOString()
              };
              
              newData.set(stationId, updatedStation);
            }
            const newTotal = Array.from(newData.values()).reduce((sum, station) => sum + station.currentCount, 0);
            setOccupiedCount(newTotal);

            return newData;
          });
        }
      };

      es.onmessage = async (e) => {
        try {
          const eventData = JSON.parse(e.data);
          
          if (!isMounted) return;

          if (!isInitialized) {
            // Buffer events during initialization
            setEventBuffer(prev => [...prev, eventData]);
          } else {
            // Process events immediately if initialized
            handleSSEEvent(eventData);
          }
        } catch (err) {
          console.error("Invalid SSE JSON", err);
        }
      };

      es.onerror = (evt) => {
        console.warn(
          "[SSE] connection error, will try to reconnect:",
          evt,
          "readyState:",
          es.readyState,
        );
        setStreamError(true);
      };
    }

    return () => {
      isMounted = false;
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      console.log("SSE connection closed.");
    };
  }, [isInitialized]);

  // Process buffered events after initialization
  useEffect(() => {
    if (isInitialized && eventBuffer.length > 0) {
      eventBuffer.forEach(eventData => {
        const { stationId, count } = eventData;
        
        // Skip SSE initial events since we calculate from station data
        if (stationId === null) {
          return;
        }

        // Update occupied count
        if (typeof count === "number") {
          setLastUpdate(Date.now());
        }
        
        // Update specific station data
        if (stationId) {
          setStationData((prevData) => {
            const newData = new Map(prevData);
            const existingStation = newData.get(stationId);
            if (existingStation) {
              const updatedCount = count;
              const updatedUsageRate = existingStation.capacity > 0 ? updatedCount / existingStation.capacity : 0;
              const updatedIsOverCapacity = existingStation.capacity > 0 && updatedCount >= existingStation.capacity;
              
              const updatedStation = {
                ...existingStation,
                currentCount: updatedCount,
                usageRate: updatedUsageRate,
                isOverCapacity: updatedIsOverCapacity,
                lastUpdated: new Date().toISOString()
              };
              
              newData.set(stationId, updatedStation);
            }
            const newTotal = Array.from(newData.values()).reduce((sum, station) => sum + station.currentCount, 0);
            setOccupiedCount(newTotal);

            return newData;
          });
        }
      });
      setEventBuffer([]); // Clear buffer after processing
    }
  }, [isInitialized, eventBuffer]);

  const error = snapshotError || streamError;
  
  const value = {
    occupiedCount,
    stationData,
    error,
    snapshotError,
    streamError,
    lastUpdate
  };

  return (
    <OverviewStreamContext.Provider value={value}>
      {children}
    </OverviewStreamContext.Provider>
  );
}

