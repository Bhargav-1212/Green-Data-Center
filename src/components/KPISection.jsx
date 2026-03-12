import React from 'react';
import { Zap, Activity, Cpu, Leaf, AlertTriangle, TrendingUp, TrendingDown, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useWebSocketData } from '../context/WebSocketContext';
import '../index.css';

function KPISection() {
    const { statusData, facilityData } = useWebSocketData();

    // Use facilityData if available, fallback to mock/calculated
    const coolingPower = facilityData ? Math.round(facilityData.Cooling_Unit_Power_kW * 1000) : (statusData && statusData.length > 0 ? Math.round(statusData.reduce((sum, s) => sum + s.power_draw, 0)) : 4285);
    const avgCpu = facilityData ? facilityData.Server_Workload.toFixed(1) : (statusData && statusData.length > 0 ? (statusData.reduce((sum, s) => sum + s.cpu_utilization, 0) / statusData.length).toFixed(1) : 68.5);
    
    const energyCost = facilityData ? facilityData.Total_Energy_Cost.toFixed(2) : '0.12';
    const chillerUsage = facilityData ? facilityData.Chiller_Usage.toFixed(1) : '85.2';
    const ahuUsage = facilityData ? facilityData.AHU_Usage.toFixed(1) : '45.0';
    
    // Dynamic PUE based on facility cooling efficiency
    const currentPUE = facilityData ? (1.1 + (facilityData.Server_Workload / 300)).toFixed(2) : '1.24';

    const activeAlerts = statusData && statusData.length > 0 ? statusData.filter(s => s.risk_level === 'Critical' || s.risk_level === 'Warning').length : 2;
    const anomalies = statusData && statusData.length > 0 ? statusData.filter(s => s.is_anomaly).length : 0;
    
    const isHealthy = anomalies === 0 && activeAlerts === 0;

    const kpis = [
        {
            title: 'System Health Panel',
            value: isHealthy ? 'Optimal' : (anomalies > 0 ? 'Anomalies' : 'Risk Alerts'),
            icon: isHealthy ? <ShieldCheck size={20} color="#10B981" /> : <ShieldAlert size={20} color="#EF4444" />,
            trend: 0,
            trendType: 'neutral',
            customColor: isHealthy ? '#10B981' : '#EF4444'
        },
        {
            title: 'Cooling Power Draw',
            value: `${coolingPower} W`,
            icon: <Zap size={20} color="var(--accent-primary)" />,
            trend: -3.2,
            trendType: 'good'
        },
        {
            title: 'Energy Cost / hr',
            value: `$${energyCost}`,
            icon: <Activity size={20} color="var(--accent-primary)" />,
            trend: -0.05,
            trendType: 'good'
        },
        {
            title: 'Facility Avg Workload',
            value: `${avgCpu} %`,
            icon: <Cpu size={20} color="var(--accent-primary)" />,
            trend: 4.1,
            trendType: 'neutral'
        },
        {
            title: 'Current PUE Value',
            value: currentPUE,
            icon: <Activity size={20} color="var(--accent-primary)" />,
            trend: -0.05,
            trendType: 'good',
            isPue: true
        },
        {
            title: 'Active Anomalies',
            value: anomalies.toString(),
            icon: <Activity size={20} color={anomalies > 0 ? '#EF4444' : 'var(--accent-primary)'} />,
            trend: anomalies > 0 ? 10 : 0,
            trendType: anomalies > 0 ? 'bad' : 'neutral'
        },
        {
            title: 'Active Risk Alerts',
            value: activeAlerts.toString(),
            icon: <AlertTriangle size={20} color={activeAlerts > 0 ? 'var(--accent-amber)' : 'var(--accent-primary)'} />,
            trend: -1,
            trendType: 'good'
        }
    ];

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: '20px'
        }}>
            {kpis.map((kpi, index) => <KPICard key={index} {...kpi} />)}
        </div>
    );
}

function KPICard({ title, value, icon, trend, trendType, isPue, customColor }) {
    let cardColor = customColor || 'var(--text-primary)';
    let cardBorder = customColor ? `1px solid ${customColor}` : '1px solid var(--border-light)';

    if (isPue) {
        const val = parseFloat(value);
        if (val < 1.3) {
            cardColor = 'var(--accent-primary)';
            cardBorder = '1px solid var(--accent-primary)';
        } else if (val <= 1.6) {
            cardColor = 'var(--accent-amber)';
            cardBorder = '1px solid var(--accent-amber)';
        } else {
            cardColor = 'var(--accent-red)';
            cardBorder = '1px solid var(--accent-red)';
        }
    }

    const TrendIcon = trend < 0 ? TrendingDown : TrendingUp;
    const trendColor = trendType === 'good' ? 'var(--accent-primary)' : (trendType === 'bad' ? 'var(--accent-red)' : 'var(--text-secondary)');

    return (
        <div style={{
            backgroundColor: 'var(--surface-light)',
            borderRadius: '12px',
            padding: '24px',
            border: cardBorder,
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
                color: cardColor,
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
