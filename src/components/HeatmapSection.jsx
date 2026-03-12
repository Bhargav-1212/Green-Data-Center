import React from 'react';
import { Moon, Brain } from 'lucide-react';
import { useWebSocketData } from '../context/WebSocketContext';
import { useFilterContext } from '../context/FilterContext';

function HeatmapSection() {
    const { statusData } = useWebSocketData();
    const { zone } = useFilterContext();
    
    // Fallback or mapped servers
    let servers = statusData?.length > 0 ? statusData.map(s => ({
        id: s.server_id,
        status: s.risk_level,
        temp: Math.round(s.temperature),
        cpu: Math.round(s.cpu_utilization),
        power: Math.round(s.power_draw),
        isLowPower: Math.round(s.power_draw) < 80,
        // Mocking an AI confidence score based on the risk level for the UI
        aiConfidence: s.risk_level === 'Critical' ? 85 + Math.floor(Math.random()*10) : 92 + Math.floor(Math.random()*7)
    })) : Array.from({ length: 20 }, (_, i) => ({
        id: `SVR-${(i+1).toString().padStart(2, '0')}`,
        status: 'Safe', temp: 25, cpu: 10, power: 100, isLowPower: false, aiConfidence: 95
    }));

    // Filter by Zone
    if (zone === 'Rack Area A') {
        servers = servers.slice(0, 6); // SVR-01 to SVR-06
    } else if (zone === 'Rack Area B (High Density)') {
        servers = servers.slice(6, 14); // SVR-07 to SVR-14
    } else if (zone === 'Rack Area C') {
        servers = servers.slice(14, 20); // SVR-15 to SVR-20
    }
    return (
        <div style={{
            backgroundColor: 'var(--surface-light)',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid var(--border-light)',
            height: '100%',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Server Heatmap ({zone})</h3>
                <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }}></div> Safe</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--accent-amber)' }}></div> Warning</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--accent-red)' }}></div> Critical</span>
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gridTemplateRows: 'repeat(4, 1fr)',
                gap: '12px'
            }}>
                {servers.map(server => <ServerCard key={server.id} server={server} />)}
            </div>

            <style>
                {`
          /* Removed borderPulse animation as requested */
        `}
            </style>
        </div>
    );
}

function ServerCard({ server }) {
    const { id, status, temp, cpu, power, isLowPower, aiConfidence } = server;

    let statusColor = 'var(--text-secondary)';
    let badgeBg = 'transparent';
    let isCritical = status === 'Critical';

    if (status === 'Safe') { statusColor = 'var(--accent-primary)'; badgeBg = '#E0F2FE'; }
    if (status === 'Warning') { statusColor = 'var(--accent-amber)'; badgeBg = '#FEF3C7'; }
    if (status === 'Critical') { statusColor = 'var(--accent-red)'; badgeBg = '#FEE2E2'; }

    // Calculate SVG Circle Dash
    const radius = 14;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (cpu / 100) * circumference;

    return (
        <div style={{
            backgroundColor: 'var(--surface-light)',
            border: isCritical ? '1px solid #EF4444' : '1px solid var(--border-light)',
            borderRadius: '8px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            position: 'relative',
            opacity: isLowPower ? 0.6 : 1,
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
        }}>
            {/* AI Confidence Overlay */}
            <div style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                backgroundColor: 'var(--surface-light)',
                border: '1px solid var(--border-light)',
                borderRadius: '12px',
                padding: '2px 6px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '9px',
                fontWeight: '600',
                color: 'var(--accent-primary)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <Brain size={10} />
                {aiConfidence}%
            </div>

            {/* Top Row: ID and CPU Gauge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>{id}</span>

                {/* CPU Gauge */}
                <div style={{ position: 'relative', width: '32px', height: '32px' }}>
                    <svg width="32" height="32" viewBox="0 0 32 32">
                        <circle cx="16" cy="16" r={radius} fill="none" stroke="#E0F2FE" strokeWidth="1.5" />
                        <circle cx="16" cy="16" r={radius} fill="none" stroke="var(--accent-primary)" strokeWidth="1.5"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease' }}
                        />
                    </svg>
                    <div style={{
                        position: 'absolute',
                        top: 0, left: 0, width: '100%', height: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '9px', fontWeight: '700', color: 'var(--text-primary)'
                    }}>
                        {cpu}%
                    </div>
                </div>
            </div>

            {/* Middle: Temperature */}
            <div style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '4px'
            }}>
                <span style={{ fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{temp}°</span>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>C</span>
            </div>

            {/* Bottom: Status Badge & Power */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                {isLowPower ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '11px', fontWeight: '500' }}>
                        <Moon size={12} /> Idle
                    </div>
                ) : (
                    <div style={{
                        padding: '1px 6px',
                        backgroundColor: badgeBg,
                        color: statusColor,
                        borderRadius: '4px',
                        fontSize: '9px',
                        fontWeight: '600',
                        textTransform: 'uppercase'
                    }}>
                        {status}
                    </div>
                )}

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {power}W
                </div>
            </div>
        </div>
    );
}

export default HeatmapSection;
