import React from 'react';
import { Wrench, CalendarDays } from 'lucide-react';
import { useWebSocketData } from '../context/WebSocketContext';

function PredictiveMaintenance() {
    const { statusData } = useWebSocketData();

    const rankedServers = [...(statusData || [])].sort((a, b) => (b.maintenance_risk || 0) - (a.maintenance_risk || 0));

    const getColor = (risk) => {
        if (risk > 0.7) return '#EF4444'; // Red
        if (risk > 0.4) return '#F59E0B'; // Amber
        return '#10B981'; // Green
    };

    const heatmapDays = Array.from({ length: 35 }).map((_, i) => {
        if (!statusData || statusData.length === 0) return 0.1;
        const fallingOnDay = statusData.filter(s => {
            if (s.estimated_hours_to_maintenance == null) return false;
            const days = Math.floor(s.estimated_hours_to_maintenance / 24);
            return days === i && s.maintenance_risk > 0.3;
        });
        
        return fallingOnDay.length > 0 
            ? Math.max(...fallingOnDay.map(s => s.maintenance_risk))
            : (Math.random() * 0.15 + 0.05); // Ambient low risk
    });

    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Wrench size={24} color="var(--accent-primary)" />
                    Predictive Maintenance
                </h2>
            </div>
            
            <div style={{ display: 'flex', gap: '24px' }}>
                <div style={{ flex: 1, backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '24px', color: 'var(--text-primary)' }}>Risk Ranking & ETA</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {rankedServers.slice(0, 10).map((s) => (
                            <div key={s.server_id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', backgroundColor: '#F8FAFC', borderRadius: '8px', borderLeft: `4px solid ${getColor(s.maintenance_risk)}` }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', width: '80px' }}>{s.server_id}</span>
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Risk Score</span>
                                        <span style={{ fontSize: '14px', fontFamily: 'var(--font-mono)', fontWeight: '600', color: getColor(s.maintenance_risk) }}>
                                            {((s.maintenance_risk || 0) * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Est. Time to Intervention</span>
                                    <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                        {(s.estimated_hours_to_maintenance || 168) < 24 ? `${s.estimated_hours_to_maintenance} Hours` : `${Math.floor((s.estimated_hours_to_maintenance || 168) / 24)} Days`}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ flex: 1, backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '24px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CalendarDays size={18} color="var(--accent-primary)" />
                        7-Day Maintenance Window Heatmap
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                            <div key={day} style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600' }}>{day}</div>
                        ))}
                        {heatmapDays.map((risk, i) => {
                            const bg = risk > 0.7 ? '#FECACA' : risk > 0.4 ? '#FEF3C7' : '#D1FAE5';
                            const opacity = risk > 0.7 ? 1 : risk > 0.4 ? 0.8 : 0.4;
                            
                            return (
                                <div key={i} title={`Day ${i}: Risk ${(risk*100).toFixed(0)}%`} style={{ aspectRatio: '1', backgroundColor: bg, opacity, borderRadius: '4px', border: '1px solid rgba(0,0,0,0.05)' }}></div>
                            );
                        })}
                    </div>
                    <div style={{ marginTop: '24px', display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-secondary)', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 12, height: 12, backgroundColor: '#D1FAE5', borderRadius: '2px' }}></div> Low Risk</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 12, height: 12, backgroundColor: '#FEF3C7', borderRadius: '2px' }}></div> Medium Risk</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 12, height: 12, backgroundColor: '#FECACA', borderRadius: '2px' }}></div> Action Required</div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default PredictiveMaintenance;
