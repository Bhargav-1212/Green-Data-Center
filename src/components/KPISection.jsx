import React from 'react';
import { Zap, Activity, Cpu, Leaf, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import '../index.css';

function KPISection() {
    const kpis = [
        {
            title: 'Total Power Draw',
            value: '4,285 kW',
            icon: <Zap size={20} color="var(--accent-primary)" />,
            trend: -3.2,
            trendType: 'good'
        },
        {
            title: 'Current PUE Value',
            value: '1.24',
            icon: <Activity size={20} color="var(--accent-primary)" />,
            trend: -0.05,
            trendType: 'good',
            isPue: true
        },
        {
            title: 'Avg CPU Utilization',
            value: '68.5 %',
            icon: <Cpu size={20} color="var(--accent-primary)" />,
            trend: 4.1,
            trendType: 'neutral'
        },
        {
            title: 'Energy Saved Today',
            value: '156.4 kWh',
            icon: <Leaf size={20} color="var(--accent-primary)" />,
            trend: 12.5,
            trendType: 'good'
        },
        {
            title: 'Active Thermal Alerts',
            value: '2',
            icon: <AlertTriangle size={20} color="var(--accent-amber)" />,
            trend: -1,
            trendType: 'good'
        }
    ];

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '20px'
        }}>
            {kpis.map((kpi, index) => <KPICard key={index} {...kpi} />)}
        </div>
    );
}

function KPICard({ title, value, icon, trend, trendType, isPue }) {
    // PUE styling logic
    let pueColor = 'var(--text-primary)';
    let pueBorder = '1px solid var(--border-light)';

    if (isPue) {
        const val = parseFloat(value);
        if (val < 1.3) {
            pueColor = 'var(--accent-primary)';
            pueBorder = '1px solid var(--accent-primary)';
        } else if (val <= 1.6) {
            pueColor = 'var(--accent-amber)';
            pueBorder = '1px solid var(--accent-amber)';
        } else {
            pueColor = 'var(--accent-red)';
            pueBorder = '1px solid var(--accent-red)';
        }
    }

    const TrendIcon = trend < 0 ? TrendingDown : TrendingUp;
    const trendColor = trendType === 'good' ? 'var(--accent-primary)' : (trendType === 'bad' ? 'var(--accent-red)' : 'var(--text-secondary)');

    return (
        <div style={{
            backgroundColor: 'var(--surface-light)',
            borderRadius: '12px',
            padding: '24px',
            border: isPue ? pueBorder : '1px solid var(--border-light)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            transition: 'transform 0.2s',
            cursor: 'default',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
        }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{
                    color: 'var(--text-secondary)',
                    fontSize: '13px',
                    fontWeight: '500',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase'
                }}>
                    {title}
                </h3>
                <div style={{
                    padding: '8px',
                    backgroundColor: '#F8FAFC', // --bg-light
                    borderRadius: '8px'
                }}>
                    {icon}
                </div>
            </div>

            <div style={{
                fontSize: '32px',
                fontWeight: '700',
                color: isPue ? pueColor : 'var(--text-primary)',
                fontFamily: 'var(--font-mono)'
            }}>
                {value}
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                color: trendColor,
                fontWeight: '500'
            }}>
                <TrendIcon size={16} />
                <span>{Math.abs(trend)}% from baseline</span>
            </div>

        </div>
    );
}

export default KPISection;
