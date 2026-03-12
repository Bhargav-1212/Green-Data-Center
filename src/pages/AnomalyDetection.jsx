import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertOctagon, Clock } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis } from 'recharts';
import { useWebSocketData } from '../context/WebSocketContext';
import axios from 'axios';

function AnomalyDetection() {
    const { statusData } = useWebSocketData();
    const [auditLogs, setAuditLogs] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:8000/api/audit').then(res => {
            setAuditLogs(res.data.audit_logs.filter(log => log.trigger_reason.includes('Anomaly')));
        }).catch(err => console.error(err));
    }, []);

    const activeAnomalies = statusData.filter(s => s.is_anomaly);
    const scatterData = statusData.map(s => ({
        x: s.cpu_utilization,
        y: s.power_draw,
        z: s.temperature,
        id: s.server_id,
        isAnomaly: s.is_anomaly,
        reason: s.anomaly_reason
    }));

    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert size={24} color="var(--accent-primary)" />
                    Isolation Forest Anomaly Detection
                </h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ padding: '8px 16px', backgroundColor: activeAnomalies.length > 0 ? '#FEF2F2' : '#F1F5F9', color: activeAnomalies.length > 0 ? '#EF4444' : 'var(--text-secondary)', borderRadius: '8px', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <AlertOctagon size={16} />
                        {activeAnomalies.length} Live Anomalies
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Scatter Plot */}
                <div style={{ flex: 2, backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>Live Server Behavior Cluster (CPU vs Power)</h3>
                    <div style={{ height: '400px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                                <XAxis type="number" dataKey="x" name="CPU Utilization" unit="%" stroke="var(--text-muted)" />
                                <YAxis type="number" dataKey="y" name="Power Draw" unit="W" stroke="var(--text-muted)" />
                                <ZAxis type="number" dataKey="z" range={[60, 400]} name="Temperature" unit="°C" />
                                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid var(--border-light)' }} />
                                <Scatter name="Servers" data={scatterData} fill="#8884d8">
                                    {scatterData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.isAnomaly ? '#EF4444' : '#0EA5E9'} />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Active Anomalies List */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '480px', overflowY: 'auto' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>Anomaly Context Cards</h3>
                    {activeAnomalies.map(ano => (
                        <div key={ano.server_id} style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: '#B91C1C' }}>{ano.server_id}</span>
                                <span style={{ fontSize: '12px', backgroundColor: '#FEE2E2', color: '#991B1B', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>Score: {ano.anomaly_score?.toFixed(2) || 'N/A'}</span>
                            </div>
                            <span style={{ fontSize: '13px', color: '#7F1D1D' }}>{ano.anomaly_reason}</span>
                            <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px', color: '#991B1B' }}>
                                <span>CPU: {ano.cpu_utilization?.toFixed(1)}%</span>
                                <span>Pwr: {ano.power_draw?.toFixed(0)}W</span>
                                <span>Temp: {ano.temperature?.toFixed(1)}°C</span>
                            </div>
                        </div>
                    ))}
                    {activeAnomalies.length === 0 && (
                        <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#F8FAFC', borderRadius: '8px', color: 'var(--text-secondary)' }}>
                            No live anomalies detected by Isolation Forest.
                        </div>
                    )}
                </div>
            </div>

            {/* Timeline */}
            <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>Historical Anomalies (7 Days)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {auditLogs.slice(0, 5).map(log => (
                        <div key={log.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', borderBottom: '1px solid var(--border-light)' }}>
                            <Clock size={16} color="var(--text-muted)" />
                            <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', width: '160px' }}>{new Date(log.timestamp).toLocaleString()}</span>
                            <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)', width: '100px' }}>{log.target}</span>
                            <span style={{ fontSize: '14px', color: '#EF4444', flex: 1 }}>{log.trigger_reason}</span>
                        </div>
                    ))}
                    {auditLogs.length === 0 && <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>No historical anomalies found.</span>}
                </div>
            </div>
        </main>
    );
}

export default AnomalyDetection;
