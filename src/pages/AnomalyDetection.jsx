import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertOctagon, Clock } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis } from 'recharts';
import { useWebSocketData } from '../context/WebSocketContext';
import axios from 'axios';

function AnomalyDetection() {
    const { statusData } = useWebSocketData();
    const [auditLogs, setAuditLogs] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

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
        reason: s.anomaly_reason || "Normal pattern"
    }));

    // Pagination Logic
    const indexOfLastLog = currentPage * itemsPerPage;
    const indexOfFirstLog = indexOfLastLog - itemsPerPage;
    const currentLogs = auditLogs.slice(indexOfFirstLog, indexOfLastLog);
    const totalPages = Math.ceil(auditLogs.length / itemsPerPage);

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div style={{ backgroundColor: 'white', padding: '12px', border: '1px solid var(--border-light)', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                    <p style={{ margin: 0, fontWeight: '700', color: data.isAnomaly ? '#EF4444' : 'var(--text-primary)' }}>{data.id}</p>
                    <p style={{ margin: '4px 0', fontSize: '12px', color: 'var(--text-secondary)' }}>{data.reason}</p>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '11px', marginTop: '4px' }}>
                        <span>CPU: {data.x}%</span>
                        <span>Power: {data.y}W</span>
                    </div>
                </div>
            );
        }
        return null;
    };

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
                                <Tooltip content={<CustomTooltip />} />
                                <Scatter name="Servers" data={scatterData} fill="#8884d8">
                                    {scatterData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.isAnomaly ? '#EF4444' : '#0EA5E9'} />
                                    ))}
                                </Scatter>
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Intelligent Insights Section */}
                <div style={{ flex: 1, backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>What Isolation Forest Catches</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        <InsightItem title="Silent Power Drain" desc="CPU at 20% but power is 3x higher than usual with normal temps." color="#EF4444" />
                        <InsightItem title="Memory Leak Behavior" desc="Steady memory climb over hours while CPU stays flat. Predicts crashes." color="#F59E0B" />
                        <InsightItem title="Cooling Inefficiency" desc="Outlet/Inlet gap exceeds load-based threshold. Physical fault signal." color="#0EA5E9" />
                        <InsightItem title="Unusual Idle Activity" desc="Micro-spikes and abnormal power draw on verified idle servers." color="#8B5CF6" />
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Active Anomalies List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '500px', overflowY: 'auto' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>Anomaly Context Cards</h3>
                    {activeAnomalies.map(ano => (
                        <div key={ano.server_id} style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: '#B91C1C' }}>{ano.server_id}</span>
                                <span style={{ fontSize: '12px', backgroundColor: '#FEE2E2', color: '#991B1B', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>Score: {ano.anomaly_score?.toFixed(2) || 'N/A'}</span>
                            </div>
                            <span style={{ fontSize: '13px', color: '#7F1D1D', fontWeight: '500' }}>{ano.anomaly_reason}</span>
                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px', fontSize: '12px', color: '#B91C1C', flexWrap: 'wrap' }}>
                                <MetricChip label="CPU" value={`${ano.cpu_utilization?.toFixed(1)}%`} />
                                <MetricChip label="Power" value={`${ano.power_draw?.toFixed(0)}W`} />
                                <MetricChip label="RAM" value={`${ano.memory_gb?.toFixed(1)}GB`} />
                                <MetricChip label="Temp" value={`${ano.temperature?.toFixed(1)}°C`} />
                            </div>
                        </div>
                    ))}
                    {activeAnomalies.length === 0 && (
                        <div style={{ padding: '24px', textAlign: 'center', backgroundColor: '#F8FAFC', borderRadius: '8px', color: 'var(--text-secondary)' }}>
                            No live anomalies detected.
                        </div>
                    )}
                </div>

                {/* Timeline with Pagination */}
                <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>Historical Anomaly Log</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button 
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-light)', backgroundColor: 'white', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}
                            >
                                Prev
                            </button>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Page {currentPage} of {totalPages || 1}</span>
                            <button 
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages || totalPages === 0}
                                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid var(--border-light)', backgroundColor: 'white', cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer', opacity: (currentPage === totalPages || totalPages === 0) ? 0.5 : 1 }}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                        {currentLogs.map(log => (
                            <div key={log.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', borderBottom: '1px solid var(--border-light)' }}>
                                <Clock size={14} color="var(--text-muted)" />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>{log.target}</span>
                                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    <span style={{ fontSize: '12px', color: '#EF4444' }}>{log.trigger_reason}</span>
                                </div>
                            </div>
                        ))}
                        {auditLogs.length === 0 && <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>No historical anomalies found.</span>}
                    </div>
                </div>
            </div>
        </main>
    );
}

function InsightItem({ title, desc, color }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: color }}>{title}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{desc}</span>
        </div>
    );
}

function MetricChip({ label, value }) {
    return (
        <div style={{ padding: '2px 8px', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <strong>{label}:</strong> {value}
        </div>
    );
}
export default AnomalyDetection;
