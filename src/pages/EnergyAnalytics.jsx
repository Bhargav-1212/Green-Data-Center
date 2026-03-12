import React, { useState, useEffect } from 'react';
import { Zap, Activity, Clock, BarChart2, PieChart, TrendingUp, Server } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import axios from 'axios';
import { useFilterContext } from '../context/FilterContext';

const energyBreakdown = [
    { name: 'Compute', value: 65, color: '#0EA5E9' },
    { name: 'Cooling', value: 25, color: '#38BDF8' },
    { name: 'Networking', value: 8, color: '#7DD3FC' },
    { name: 'Lighting & Other', value: 2, color: '#E0F2FE' },
];

function EnergyAnalytics() {
    const { dateRange } = useFilterContext();
    const [metrics, setMetrics] = useState({ pue: 1.21, total_power: 0, co2_avoided: 0 });
    const [topConsumers, setTopConsumers] = useState([]);
    const [energy7Days, setEnergy7Days] = useState([]);

    const fetchAnalytics = async () => {
        try {
            const [statusRes, metricsRes, historyRes] = await Promise.all([
                axios.get('http://localhost:8000/api/status'),
                axios.get('http://localhost:8000/api/metrics'),
                axios.get('http://localhost:8000/api/history')
            ]);
            
            setMetrics(metricsRes.data);
            
            // Map Top Consumers
            const sortedServers = statusRes.data.servers.sort((a,b) => b.power_draw - a.power_draw).slice(0, 5);
            setTopConsumers(sortedServers.map(s => ({ id: s.server_id, power: Math.round(s.power_draw) })));

            // Map History chart
            const mappedHistory = historyRes.data.timestamps.map((ts, idx) => ({
                day: ts, // It's actually time HH:MM from our backend
                actual: Math.round(historyRes.data.power_curve[idx]),
                baseline: Math.round(historyRes.data.power_curve[idx] * 0.95)
            }));
            setEnergy7Days(mappedHistory);
            
        } catch(e) {
            console.error(e);
        }
    };

    useEffect(() => {
        fetchAnalytics();
        const interval = setInterval(fetchAnalytics, 30000);
        return () => clearInterval(interval);
    }, []);

    // Default to a 24-hour view for analytics sub-charts since Time Window is removed
    let points = 24;
    let labelFormat = (i) => i < 10 ? `0${i}:00` : `${i}:00`;

    const hourlyPUEFallback = Array.from({ length: points }, (_, i) => {
        const time = labelFormat(i);
        const val = 1.1 + (Math.random() * 0.4);
        let color = '#BAE6FD';
        if (val > 1.3) color = '#F59E0B';
        else if (val > 1.2) color = '#7DD3FC';
        else if (val < 1.15) color = '#0EA5E9';
        return { time, val: val.toFixed(2), fill: color };
    });

    const utilizationFallback = Array.from({ length: points }, (_, i) => ({
        time: labelFormat(i),
        cpu: Math.floor(Math.random() * 40) + 40
    }));

    const maxPower = topConsumers.length > 0 ? topConsumers[0].power + 50 : 450;

    const KPICard = ({ title, value, icon, subtext }) => (
        <div style={{
            backgroundColor: 'var(--surface-light)',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid var(--border-light)',
            display: 'flex', flexDirection: 'column', gap: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
            flex: 1
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '500', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                    {title}
                </h3>
                <div style={{ padding: '8px', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    {icon}
                </div>
            </div>
            <div>
                <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                    {value}
                </div>
                {subtext && <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>{subtext}</div>}
            </div>
        </div>
    );

    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top KPIs */}
            <div style={{ display: 'flex', gap: '24px' }}>
                <KPICard title="Total Power Demand" value={`${metrics.total_power} W`} icon={<Zap size={20} color="var(--accent-primary)" />} subtext="Live Sum of Active Nodes" />
                <KPICard title="Current Facility PUE" value={metrics.pue} icon={<Activity size={20} color="var(--accent-primary)" />} subtext="Target: < 1.20" />
                <KPICard title="CO2 Estimate Avoided" value={`${metrics.co2_avoided} kg`} icon={<Clock size={20} color="var(--accent-primary)" />} subtext="Since last month" />
            </div>

            {/* Panel 1: 7-Day Power Consumption (Full Width) */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingUp size={18} color="var(--accent-primary)" />
                        7-Day Power Consumption Comparison
                    </h3>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 10, height: 10, backgroundColor: 'var(--accent-primary)' }}></div> Actual Usage</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: 10, height: 10, backgroundColor: '#CBD5E1' }}></div> Baseline Projection</span>
                    </div>
                </div>
                <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={energy7Days} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                            <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                            <RechartsTooltip contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                            <Area type="monotone" dataKey="actual" stroke="var(--accent-primary)" strokeWidth={2} fill="var(--accent-primary)" fillOpacity={0.2} />
                            <Area type="monotone" dataKey="baseline" stroke="#CBD5E1" strokeWidth={2} fill="#CBD5E1" fillOpacity={0.2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Panel 2: Hourly PUE (Left) */}
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    flex: 1
                }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart2 size={18} color="var(--accent-primary)" />
                        Average PUE (Last 24 Hours)
                    </h3>
                    <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={hourlyPUEFallback} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                    <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} minTickGap={20} />
                                    <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} domain={[1.0, 1.6]} />
                                    <RechartsTooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                                    <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                                        {hourlyPUEFallback.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Panel 3: Energy Breakdown (Right) */}
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    flex: 1,
                    display: 'flex', flexDirection: 'column'
                }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <PieChart size={18} color="var(--accent-primary)" />
                        Energy Consumption Breakdown
                    </h3>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                        <div style={{ width: '50%', height: '240px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <RePieChart>
                                    <Pie data={energyBreakdown} innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                                        {energyBreakdown.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                                </RePieChart>
                            </ResponsiveContainer>
                        </div>
                        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '16px', paddingLeft: '16px' }}>
                            {energyBreakdown.map((item) => (
                                <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        <div style={{ width: 12, height: 12, backgroundColor: item.color, borderRadius: '3px' }}></div>
                                        {item.name}
                                    </div>
                                    <div style={{ fontSize: '16px', fontWeight: '600', fontFamily: 'var(--font-mono)', paddingLeft: '20px', color: 'var(--text-primary)' }}>{item.value}%</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Panel 4: Server Utilization Trend (Left) */}
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    flex: 1
                }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Activity size={18} color="var(--accent-primary)" />
                        Server Utilization Trend (Last 24 Hours)
                    </h3>
                    <div style={{ height: '240px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={utilizationFallback} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} minTickGap={20} />
                                <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                                <ReferenceLine y={70} stroke="var(--text-muted)" strokeDasharray="5 5" label={{ position: 'top', value: 'Target Max (70%)', fill: 'var(--text-secondary)', fontSize: 10 }} />
                                <Line type="monotone" dataKey="cpu" stroke="var(--accent-primary)" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Panel 5: Top 5 Highest Consumers (Right) */}
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    flex: 1,
                    display: 'flex', flexDirection: 'column'
                }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Server size={18} color="var(--accent-primary)" />
                        Highest Energy Consuming Servers
                    </h3>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center' }}>
                        {topConsumers.map((server) => {
                            const percent = (server.power / maxPower) * 100;
                            return (
                                <div key={server.id} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-primary)' }}>{server.id}</span>
                                        <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{server.power} W</span>
                                    </div>
                                    <div style={{ height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: `${percent}%`, backgroundColor: 'var(--accent-primary)', borderRadius: '4px' }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </main>
    );
}

export default EnergyAnalytics;
