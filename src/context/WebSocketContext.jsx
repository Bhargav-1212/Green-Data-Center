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
        let pollInterval;
        
        const isVercel = window.location.hostname !== 'localhost';
        const apiBase = isVercel ? '' : 'http://localhost:8000';

        const startPolling = () => {
            console.log('Starting fallback polling...');
            pollInterval = setInterval(async () => {
                try {
                    const [statusRes, actionsRes] = await Promise.all([
                        axios.get(`${apiBase}/api/status`),
                        axios.get(`${apiBase}/api/actions`)
                    ]);
                    if (statusRes.data.servers) setStatusData(statusRes.data.servers);
                    if (actionsRes.data.logs) setActionLogs(actionsRes.data.logs);
                } catch (e) {
                    console.error('Polling error:', e);
                }
            }, 5000);
        };

        const connect = () => {
            if (isVercel) {
                // Skip WS on Vercel and go straight to polling
                startPolling();
                return;
            }

            ws = new WebSocket('ws://localhost:8000/ws/status');
            
            ws.onopen = () => {
                console.log('WebSocket connected');
                if (pollInterval) clearInterval(pollInterval);
            };
            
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
                console.log('WebSocket disconnected. Reconnecting in 5s or starting polling...');
                if (!isVercel) {
                    reconnectTimeout = setTimeout(connect, 5000);
                }
                if (!pollInterval) startPolling();
            };
            
            ws.onerror = (err) => {
                console.error('WebSocket error:', err);
                ws.close();
            };
        };
        
        connect();
        
        return () => {
            clearTimeout(reconnectTimeout);
            if (pollInterval) clearInterval(pollInterval);
            if (ws) {
                ws.onclose = null;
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
