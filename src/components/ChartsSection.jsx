import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';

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
                        <LineChart data={forecastData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                            <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                            <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }}
                                itemStyle={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                                labelStyle={{ color: 'var(--text-primary)', marginBottom: '8px' }}
                            />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: 'var(--text-primary)' }} />
                            <Line type="monotone" dataKey="SVR-05" stroke="#0EA5E9" strokeWidth={1.5} dot={false} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="SVR-12" stroke="#38BDF8" strokeWidth={1.5} dot={false} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="SVR-03" stroke="#7DD3FC" strokeWidth={1.5} dot={false} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="SVR-19" stroke="#BAE6FD" strokeWidth={1.5} dot={false} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="SVR-08" stroke="#0284C7" strokeWidth={1.5} dot={false} activeDot={{ r: 6 }} />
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
                            {actionLog.map((log, i) => (
                                <tr key={i} style={{ borderBottom: i === actionLog.length - 1 ? 'none' : '1px solid var(--border-light)' }}>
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
