import React from 'react';
import { Moon } from 'lucide-react';

const generateServers = () => {
    return Array.from({ length: 20 }, (_, i) => {
        const id = `SVR-${(i + 1).toString().padStart(2, '0')}`;
        let status = 'Safe';
        let temp = Math.floor(Math.random() * 15) + 20; // 20-35
        let cpu = Math.floor(Math.random() * 60) + 10;
        let power = Math.floor(Math.random() * 200) + 80;
        let isLowPower = false;

        // Hardcode a few specific states for demonstration
        if (i === 4 || i === 11) {
            status = 'Critical';
            temp = Math.floor(Math.random() * 5) + 38; // 38-42
            cpu = Math.floor(Math.random() * 15) + 85; // 85-100
            power = Math.floor(Math.random() * 100) + 300; // 300-400
        } else if (i === 2 || i === 7 || i === 18) {
            status = 'Warning';
            temp = Math.floor(Math.random() * 5) + 33; // 33-37
            cpu = Math.floor(Math.random() * 20) + 70; // 70-90
            power = Math.floor(Math.random() * 100) + 200; // 200-300
        } else if (i === 9 || i === 14 || i === 19) {
            isLowPower = true;
            cpu = Math.floor(Math.random() * 5) + 1;
            power = Math.floor(Math.random() * 20) + 20;
            temp = Math.floor(Math.random() * 5) + 18;
        }

        return { id, status, temp, cpu, power, isLowPower };
    });
};

const servers = generateServers();

function HeatmapSection() {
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
                <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Server Rack Heatmap</h3>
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
    const { id, status, temp, cpu, power, isLowPower } = server;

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
