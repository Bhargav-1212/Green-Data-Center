import React, { useState, useEffect } from 'react';
import { Activity, Thermometer, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';
import axios from 'axios';

// Generate chart data based on filtered servers
const getChartData = (filteredServers) => {
    const times = ['Now', '+3m', '+6m', '+9m', '+12m', '+15m'];
    return times.map((time, idx) => {
        const point = { time };
        filteredServers.forEach(s => {
            const start = parseFloat(s.currentTemp);
            const end = parseFloat(s.t15);
            // Linear interpolation for chart points
            point[s.id] = start + ((end - start) * (idx / 5));
        });
        return point;
    });
};

function TemperatureForecast() {
    const [serversData, setServersData] = useState([]);
    const [filter, setFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    const fetchForecasts = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/forecast');
            
            const mapped = res.data.forecasts.map(s => {
                const start = s.current;
                const end = s.m15;
                let trend = 'Stable';
                if (end > start + 0.5) trend = 'Rising';
                else if (end < start - 0.5) trend = 'Falling';

                let mappedRisk = s.status;
                if (mappedRisk === 'Warning') mappedRisk = 'At-Risk'; 

                return {
                    id: s.server_id,
                    currentTemp: start.toFixed(1),
                    t5: s.m5.toFixed(1),
                    t10: s.m10.toFixed(1),
                    t15: s.m15.toFixed(1),
                    trend,
                    risk: mappedRisk
                };
            });
            
            setServersData(mapped);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching forecasts:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchForecasts();
        const interval = setInterval(fetchForecasts, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredServers = serversData.filter(s => {
        if (filter === 'All') return true;
        if (filter === 'At-Risk') return s.risk === 'At-Risk' || s.risk === 'Critical';
        return s.risk === 'Critical';
    });

    const chartData = getChartData(filteredServers);

    // Blue shades for lines
    const blueColors = ['#0EA5E9', '#0284C7', '#38BDF8', '#7DD3FC', '#BAE6FD', '#0369A1', '#075985', '#0C4A6E', '#E0F2FE', '#009688'];

    const getTrendIcon = (trend) => {
        if (trend === 'Rising') return <TrendingUp size={14} color="var(--accent-red)" />;
        if (trend === 'Falling') return <TrendingDown size={14} color="var(--accent-primary)" />;
        return <Minus size={14} color="var(--text-secondary)" />;
    };

    const getTrendColor = (trend) => {
        if (trend === 'Rising') return 'var(--accent-red)';
        if (trend === 'Falling') return 'var(--accent-primary)';
        return 'var(--text-secondary)';
    };

    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top Bar & Toggles */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Thermometer size={24} color="var(--accent-primary)" />
                    Predictive Thermal Map
                </h2>
                
                <div style={{ display: 'flex', backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '4px' }}>
                    {['All', 'At-Risk', 'Critical'].map(f => (
                        <button 
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{
                                padding: '6px 16px',
                                backgroundColor: filter === f ? '#F1F5F9' : 'transparent',
                                color: filter === f ? 'var(--text-primary)' : 'var(--text-secondary)',
                                borderRadius: '6px',
                                fontWeight: filter === f ? '600' : '500',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px'
                            }}
                        >
                            {f} Servers
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Full-Width Line Chart */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                height: '400px',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', color: 'var(--text-primary)' }}>15-Minute Temperature Trajectory</h3>
                <div style={{ flex: 1 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                            <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 5', 'dataMax + 5']} />
                            <RechartsTooltip 
                                contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }}
                                itemStyle={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}
                            />
                            {filteredServers.map((s, idx) => (
                                <Line 
                                    key={s.id} 
                                    type="monotone" 
                                    dataKey={s.id} 
                                    stroke={blueColors[idx % blueColors.length]} 
                                    strokeWidth={2} 
                                    dot={false} 
                                    activeDot={{ r: 6 }} 
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Grid of Forecast Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                {filteredServers.map((s) => (
                    <div key={s.id} style={{
                        backgroundColor: 'var(--surface-light)',
                        borderRadius: '12px',
                        padding: '20px',
                        border: s.risk === 'Critical' ? '1px solid #EF4444' : (s.risk === 'At-Risk' ? '1px solid #F59E0B' : '1px solid var(--border-light)'),
                        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '16px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-primary)', fontSize: '14px' }}>{s.id}</span>
                                <span style={{ 
                                    fontSize: '11px', fontWeight: '600', padding: '2px 6px', borderRadius: '4px', textTransform: 'uppercase',
                                    color: getTrendColor(s.trend), backgroundColor: s.trend === 'Rising' ? '#FEE2E2' : (s.trend === 'Falling' ? '#E0F2FE' : '#F1F5F9')
                                }}>
                                    {s.trend}
                                </span>
                            </div>
                            <span style={{ fontSize: '20px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{s.currentTemp}°</span>
                        </div>

                        {/* Forecast Values */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>+5m</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                    {s.t5}° {getTrendIcon(s.trend)}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>+10m</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                    {s.t10}° {getTrendIcon(s.trend)}
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>+15m</span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: s.risk === 'Critical' ? 'var(--accent-red)' : 'var(--text-primary)' }}>
                                    {s.t15}° {getTrendIcon(s.trend)}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </main>
    );
}

export default TemperatureForecast;
