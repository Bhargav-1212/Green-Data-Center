import React, { createContext, useContext, useState, useEffect } from 'react';

const WebSocketContext = createContext();

export const useWebSocketData = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
    const [statusData, setStatusData] = useState([]);
    const [actionLogs, setActionLogs] = useState([]);
    const [workloadForecast, setWorkloadForecast] = useState([]);
    const [facilityData, setFacilityData] = useState(null);

    useEffect(() => {
        let ws;
        let reconnectTimeout;
        
        const connect = () => {
            ws = new WebSocket('ws://localhost:8000/ws/status');
            
            ws.onopen = () => console.log('WebSocket connected');
            
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'update') {
                        if (data.servers) setStatusData(data.servers);
                        if (data.actions) setActionLogs(data.actions);
                        if (data.workload_forecast) setWorkloadForecast(data.workload_forecast);
                        if (data.facility_data) setFacilityData(data.facility_data);
                    }
                } catch (e) {
                    console.error('WS parse error:', e);
                }
            };
            
            ws.onclose = () => {
                console.log('WebSocket disconnected. Reconnecting in 5s...');
                reconnectTimeout = setTimeout(connect, 5000);
            };
            
            ws.onerror = (err) => {
                console.error('WebSocket error:', err);
                ws.close();
            };
        };
        
        connect();
        
        return () => {
            clearTimeout(reconnectTimeout);
            if (ws) {
                ws.onclose = null; // prevent reconnect on intentional unmount
                ws.close();
            }
        };
    }, []);

    return (
        <WebSocketContext.Provider value={{ statusData, actionLogs, workloadForecast, facilityData }}>
            {children}
        </WebSocketContext.Provider>
    );
};
