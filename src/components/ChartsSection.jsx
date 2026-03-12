import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';
import { useWebSocketData } from '../context/WebSocketContext';
import { useFilterContext } from '../context/FilterContext';
import axios from 'axios';

const forecastData = [
    { time: '10:00', 'SVR-05': 40, 'SVR-12': 38, 'SVR-03': 37, 'SVR-19': 35, 'SVR-08': 34 },
    { time: '10:03', 'SVR-05': 41, 'SVR-12': 39, 'SVR-03': 36, 'SVR-19': 35, 'SVR-08': 35 },
    { time: '10:06', 'SVR-05': 42, 'SVR-12': 40, 'SVR-03': 38, 'SVR-19': 36, 'SVR-08': 35 },
    { time: '10:09', 'SVR-05': 41, 'SVR-12': 42, 'SVR-03': 39, 'SVR-19': 37, 'SVR-08': 35 },
    { time: '10:12', 'SVR-05': 40, 'SVR-12': 41, 'SVR-03': 40, 'SVR-19': 38, 'SVR-08': 36 },
    { time: '10:15', 'SVR-05': 38, 'SVR-12': 39, 'SVR-03': 40, 'SVR-19': 38, 'SVR-08': 37 }, // AI intervention kicks in
];

const actionLog = [
    { time: '10:14:02', type: 'Migrate', server: 'SVR-12', reason: 'Temp critical threshold', status: 'In Progress' },
    { time: '10:12:45', type: 'Cool', server: 'Zone B', reason: 'Predictive thermal spike', status: 'Completed' },
    { time: '10:08:11', type: 'Suspend', server: 'SVR-19', reason: 'Idle > 30 mins', status: 'Completed' },
    { time: '09:55:20', type: 'Override', server: 'SVR-02', reason: 'Manual operator action', status: 'Active' },
    { time: '09:42:15', type: 'Migrate', server: 'SVR-05', reason: 'Load balancing (PUE opt)', status: 'Completed' },
    { time: '09:30:00', type: 'Cool', server: 'Zone A', reason: 'Routine interval', status: 'Completed' },
];

const getActionColor = (type) => {
    switch (type) {
        case 'Migrate': return { text: '#1D4ED8', bg: '#DBEAFE' }; // Blue
        case 'Cool': return { text: '#0E7490', bg: '#CFFAFE' }; // Cyan
        case 'Suspend': return { text: '#6D28D9', bg: '#EDE9FE' }; // Purple
        case 'Override': return { text: '#B45309', bg: '#FEF3C7' }; // Orange
        default: return { text: 'var(--text-muted)', bg: '#F1F5F9' };
    }
};

function ChartsSection() {
    const { actionLogs } = useWebSocketData();
    const { aiMode } = useFilterContext();
    const [realForecastData, setRealForecastData] = useState([]);
    const [forecastKeys, setForecastKeys] = useState([]);

    useEffect(() => {
        const fetchForecast = () => {
            axios.get('http://localhost:8000/api/forecast').then(res => {
                const fData = res.data.forecasts;
                // Get top 5 critical/warning
                const top5 = [...fData]
                    .sort((a, b) => b.current - a.current)
                    .slice(0, 5);

                const keys = top5.map(s => s.server_id);
                setForecastKeys(keys);

                const now = new Date();
                const m0 = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                now.setMinutes(now.getMinutes() + 5);
                const m5 = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                now.setMinutes(now.getMinutes() + 5);
                const m10 = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
                now.setMinutes(now.getMinutes() + 5);
                const m15 = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

                const row0 = { time: m0 };
                const row5 = { time: m5 };
                const row10 = { time: m10 };
                const row15 = { time: m15 };

                top5.forEach(s => {
                    row0[s.server_id] = Number(s.current.toFixed(1));
                    row5[s.server_id] = Number(s.m5.toFixed(1));
                    row10[s.server_id] = Number(s.m10.toFixed(1));
                    row15[s.server_id] = Number(s.m15.toFixed(1));
                });

                setRealForecastData([row0, row5, row10, row15]);
            }).catch(e => console.error("Forecast Error:", e));
        };

        fetchForecast();
        const interval = setInterval(fetchForecast, 10000);
        return () => clearInterval(interval);
    }, []);
    
    // Convert backend actionLogs to format needed here, or if empty use fallback
    let liveActionLog = [];
    if (actionLogs && actionLogs.length > 0) {
        liveActionLog = actionLogs.map(log => ({
            time: log.timestamp,
            type: log.actionType,
            server: log.target,
            reason: 'Automated policy execution',
            status: log.status
        }));
    } else {
        liveActionLog = actionLog; // fallback to the static const above
    }

    // User requested "keep recent 5 activity in ai log in main dashboard"
    liveActionLog = liveActionLog.slice(0, 5);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', height: '100%' }}>

            {/* Temp Forecast Panel */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid var(--border-light)',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                        <Activity size={18} color="var(--accent-red)" />
                        Temperature Forecast (Top 5 At-Risk)
                    </h3>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Next 15 Mins</span>
                </div>

                <div style={{ flex: 1, minHeight: '200px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={realForecastData.length > 0 ? realForecastData : forecastData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                            <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }}
                                itemStyle={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                                labelStyle={{ color: 'var(--text-primary)', marginBottom: '8px' }}
                            />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: 'var(--text-primary)' }} />
                            {(forecastKeys.length > 0 ? forecastKeys : ['SVR-05', 'SVR-12', 'SVR-03', 'SVR-19', 'SVR-08']).map((key, i) => {
                                const colors = ["#0EA5E9", "#38BDF8", "#7DD3FC", "#BAE6FD", "#0284C7"];
                                return <Line key={key} type="monotone" dataKey={key} stroke={colors[i%colors.length]} strokeWidth={1.5} dot={false} activeDot={{ r: 6 }} />;
                            })}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* AI Action Log */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>AI Action Log</h3>

                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Time</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Action</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Target</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Reason</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500', textAlign: 'right' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {liveActionLog.map((log, i) => (
                                <tr key={i} style={{ borderBottom: i === liveActionLog.length - 1 ? 'none' : '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '12px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{log.time}</td>
                                    <td style={{ padding: '12px 0' }}>
                                        <span style={{
                                            color: getActionColor(log.type).text,
                                            backgroundColor: getActionColor(log.type).bg,
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: '10px',
                                            fontWeight: '500',
                                            textTransform: 'uppercase'
                                        }}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{log.server}</td>
                                    <td style={{ padding: '12px 0', color: 'var(--text-muted)' }}>{log.reason}</td>
                                    <td style={{ padding: '12px 0', textAlign: 'right', color: log.status === 'In Progress' ? 'var(--accent-amber)' : 'var(--text-primary)' }}>
                                        {log.status}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}

export default ChartsSection;
