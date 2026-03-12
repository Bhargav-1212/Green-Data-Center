import { ChevronLeft, ChevronRight, ShieldAlert, AlertOctagon, Clock } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis } from 'recharts';
import { useWebSocketData } from '../context/WebSocketContext';
import axios from 'axios';

function AnomalyDetection() {
    const { statusData } = useWebSocketData();
    const [auditLogs, setAuditLogs] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const entriesPerPage = 5;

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
                                <Tooltip 
                                    cursor={{ strokeDasharray: '3 3' }} 
                                    content={({ active, payload }) => {
                                        if (active && payload && payload.length) {
                                            const data = payload[0].payload;
                                            return (
                                                <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                                                    <p style={{ margin: 0, fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>{data.id}</p>
                                                    <p style={{ margin: 0, fontSize: '12px', color: data.isAnomaly ? '#EF4444' : 'var(--text-secondary)', fontWeight: data.isAnomaly ? '600' : '400' }}>
                                                        {data.isAnomaly ? `Anomaly: ${data.reason}` : 'Normal Behavior'}
                                                    </p>
                                                    <div style={{ marginTop: '8px', display: 'flex', gap: '8px', fontSize: '11px', color: 'var(--text-muted)' }}>
                                                        <span>CPU: {data.x.toFixed(1)}%</span>
                                                        <span>Pwr: {data.y.toFixed(0)}W</span>
                                                    </div>
                                                </div>
                                            );
                                        }
                                        return null;
                                    }}
                                />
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
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>Historical Anomaly Log</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                        {auditLogs.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage).map(log => (
                            <div key={log.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', borderBottom: '1px solid var(--border-light)' }}>
                                <Clock size={14} color="var(--text-muted)" />
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', width: '130px' }}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', width: '60px' }}>{log.target}</span>
                                <span style={{ fontSize: '13px', color: '#EF4444', flex: 1 }}>{log.trigger_reason}</span>
                            </div>
                        ))}
                        {auditLogs.length === 0 && <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>No historical anomalies found.</span>}
                    </div>
                    
                    {/* Pagination Controls */}
                    {auditLogs.length > entriesPerPage && (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                            <button 
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: currentPage === 1 ? '#F1F5F9' : 'white', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', color: 'var(--text-secondary)' }}
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>
                                Page {currentPage} of {Math.ceil(auditLogs.length / entriesPerPage)}
                            </span>
                            <button 
                                onClick={() => setCurrentPage(p => Math.min(Math.ceil(auditLogs.length / entriesPerPage), p + 1))}
                                disabled={currentPage === Math.ceil(auditLogs.length / entriesPerPage)}
                                style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: currentPage === Math.ceil(auditLogs.length / entriesPerPage) ? '#F1F5F9' : 'white', cursor: currentPage === Math.ceil(auditLogs.length / entriesPerPage) ? 'not-allowed' : 'pointer', color: 'var(--text-secondary)' }}
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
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
