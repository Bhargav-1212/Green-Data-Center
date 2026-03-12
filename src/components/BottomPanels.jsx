import React from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    ComposedChart, Line, BarChart, Bar, Cell
} from 'recharts';
import { Zap, Activity, Server, Clock } from 'lucide-react';
import { useWebSocketData } from '../context/WebSocketContext';
import '../index.css';

const energyData = Array.from({ length: 24 }, (_, i) => {
    const time = `${String(i).padStart(2, '0')}:00`;
    const baseline = Math.floor(Math.random() * 500) + 4000;
    const actual = baseline - (Math.floor(Math.random() * 300) + 100);
    return { time, actual, baseline };
});

const pueSparkline = [
    { val: 1.4 }, { val: 1.38 }, { val: 1.35 }, { val: 1.3 }, { val: 1.28 }, { val: 1.25 }, { val: 1.24 }
];


function BottomPanels() {
    const { statusData, facilityData } = useWebSocketData();
    const [energyHistory, setEnergyHistory] = React.useState([]);
    const [pueHistory, setPueHistory] = React.useState([]);

    React.useEffect(() => {
        if (facilityData) {
            const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            
            // Energy History (kW)
            setEnergyHistory(prev => {
                const newPoint = { 
                    time, 
                    actual: facilityData.Cooling_Unit_Power_kW * 10, // Scaling for visual better fit 
                    baseline: 15.0 
                };
                const updated = [...prev, newPoint].slice(-24);
                return updated;
            });

            // PUE History
            const itPower = statusData.reduce((acc, s) => acc + s.power_draw, 0) / 1000; // Total IT Power in kW
            const coolingPower = facilityData.Cooling_Unit_Power_kW;
            const currentPue = itPower > 0 ? (itPower + coolingPower) / itPower : 1.24;

            setPueHistory(prev => {
                const updated = [...prev, { val: parseFloat(currentPue.toFixed(3)) }].slice(-24);
                return updated;
            });
        }
    }, [facilityData]);

    const latestPue = pueHistory.length > 0 ? pueHistory[pueHistory.length - 1].val : 1.24;

    // Dynamically calculate Node Health Distribution
    const counts = { Critical: 0, Warning: 0, Safe: 0, Idle: 0 };
    if (statusData && statusData.length > 0) {
        statusData.forEach(s => {
            if (s.risk_level === 'Critical') counts.Critical++;
            else if (s.risk_level === 'Warning') counts.Warning++;
            else if (s.risk_level === 'Idle') counts.Idle++;
            else counts.Safe++;
        });
    }

    const workloadData = [
        { category: 'Critical', value: counts.Critical, fill: 'var(--accent-red)' },
        { category: 'Warning', value: counts.Warning, fill: 'var(--accent-amber)' },
        { category: 'Safe', value: counts.Safe, fill: 'var(--accent-primary)' },
        { category: 'Idle', value: counts.Idle, fill: 'var(--text-muted)' }
    ];

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>

            {/* Energy Consumption Trend */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid var(--border-light)',
                display: 'flex', flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                        <Zap size={16} color="var(--accent-primary)" />
                        Real-time Energy Consumption
                    </h3>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Live Stream</span>
                </div>

                <div style={{ flex: 1, minHeight: '180px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={energyHistory.length > 0 ? energyHistory : [{time: '00:00', actual: 0, baseline: 15}]} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorDiff" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.08} />
                                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                            <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)' }} interval="preserveStartEnd" />
                            <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'var(--text-primary)' }}
                                itemStyle={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}
                            />
                            <Area type="monotone" dataKey="actual" stroke="var(--accent-primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorDiff)" />
                            <Line type="step" dataKey="baseline" stroke="#CBD5E1" strokeDasharray="5 5" strokeWidth={2} dot={false} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* PUE Trend Gauge & Sparkline */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid var(--border-light)',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                        <Activity size={16} color="var(--accent-primary)" />
                        PUE Optimizaton Trend
                    </h3>
                </div>

                {/* Gauge Center */}
                <div style={{
                    position: 'relative',
                    width: '140px',
                    height: '140px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: '10px',
                    marginBottom: '20px'
                }}>
                    <svg viewBox="0 0 100 100" width="100%" height="100%">
                        <path d="M 20 80 a 45 45 0 1 1 60 0" fill="none" stroke="#F8FAFC" strokeWidth="10" strokeLinecap="round" />
                        <path d="M 20 80 a 45 45 0 1 1 60 0" fill="none" stroke="var(--accent-primary)" strokeWidth="10" strokeLinecap="round" strokeDasharray="210" strokeDashoffset={210 - (210 * Math.min((latestPue - 1) / 1, 1))} />
                    </svg>
                    <div style={{ position: 'absolute', textAlign: 'center', top: '40px' }}>
                        <div style={{ fontSize: '32px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>{latestPue.toFixed(2)}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Current PUE</div>
                    </div>
                </div>

                {/* Sparkline */}
                <div style={{ width: '100%', height: '40px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={pueHistory.length > 0 ? pueHistory : [{val: 1.24}]}>
                            <defs>
                                <linearGradient id="pueGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.08} />
                                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="val" stroke="var(--accent-primary)" strokeWidth={2} fillOpacity={1} fill="url(#pueGrad)" activeDot={{ r: 4 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Workload Distribution */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid var(--border-light)',
                display: 'flex', flexDirection: 'column',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                        <Server size={16} color="var(--text-primary)" />
                        Node Health Distribution
                    </h3>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'center' }}>
                    {workloadData.map(item => {
                        const percentage = (item.value / 20) * 100;
                        return (
                            <div key={item.category}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>{item.category} ({item.value})</span>
                                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-primary)' }}>{percentage}%</span>
                                </div>
                                {/* Custom Progress Bar */}
                                <div style={{ height: '8px', backgroundColor: '#F8FAFC', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div style={{
                                        height: '100%',
                                        width: `${percentage}%`,
                                        backgroundColor: item.fill,
                                        borderRadius: '4px',
                                        boxShadow: 'none',
                                        animation: 'none'
                                    }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

        </div>
    );
}

export default BottomPanels;
