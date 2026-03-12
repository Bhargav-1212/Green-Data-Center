import React, { useState, useEffect } from 'react';
import { Leaf, TreePine, DollarSign, BarChart2, TrendingDown, Download, FileSpreadsheet, Zap, Thermometer } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell, Legend } from 'recharts';
import { useWebSocketData } from '../context/WebSocketContext';
import { useFilterContext } from '../context/FilterContext';

const COLORS = ['#0EA5E9', '#F43F5E', '#10B981', '#F59E0B'];

function SustainabilityReport() {
    const { facilityData, statusData } = useWebSocketData();
    const { dateRange } = useFilterContext();
    const [energyMix, setEnergyMix] = useState([]);
    const [efficiencyTrend, setEfficiencyTrend] = useState([]);
    const [impactMetrics, setImpactMetrics] = useState({ co2: 3600, trees: 164, savings: 4250 });

    useEffect(() => {
        if (facilityData && statusData && statusData.length > 0) {
            // 1. Calculate Real-Time Energy Mix
            const itPowerkW = statusData.reduce((acc, s) => acc + s.power_draw, 0) / 1000;
            const coolingPowerkW = facilityData.Cooling_Unit_Power_kW || 1.45;
            const otherPowerkW = itPowerkW * 0.05; // 5% for lighting/other
            
            setEnergyMix([
                { name: 'IT Infrastructure', value: Number(itPowerkW.toFixed(2)) },
                { name: 'Cooling Systems', value: Number(coolingPowerkW.toFixed(2)) },
                { name: 'Auxiliary/Misc', value: Number(otherPowerkW.toFixed(2)) }
            ]);

            // 2. Generate Efficiency vs. Ambient Trend
            // Calculate current PUE: Total Power / IT Power
            const totalPowerkW = itPowerkW + coolingPowerkW + otherPowerkW;
            const currentPUE = totalPowerkW / (itPowerkW || 1);
            const currentAmbient = facilityData.Ambient_Temperature || 22;
            
            // Build a small queue for the trend chart
            setEfficiencyTrend(prev => {
                const newPoint = {
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    pue: Number(currentPUE.toFixed(3)),
                    ambient: Number(currentAmbient.toFixed(1))
                };
                const updated = [...prev, newPoint].slice(-20); // Keep last 20 points
                return updated;
            });

            // 3. Dynamic Impact Metrics
            // Assuming baseline PUE of 1.6 for unoptimized data centers
            const baselinePUE = 1.6;
            const savingsKW = Math.max(0, (baselinePUE - currentPUE) * itPowerkW);
            
            const monthlyCO2 = Math.floor(savingsKW * 24 * 30 * 0.443); // 0.443kg CO2 per kWh (typical US grid)
            const monthlyTrees = Math.floor(monthlyCO2 / 1.75); // ~1 tree offsets ~21kg CO2/year => ~1.75kg/mo
            const monthlySavings = Math.floor(savingsKW * 24 * 30 * 0.12); // $0.12/kWh

            setImpactMetrics({
                co2: monthlyCO2,
                trees: monthlyTrees,
                savings: monthlySavings
            });
        }
    }, [facilityData, statusData]);

    const handleDownloadPDF = () => window.open('http://localhost:8000/api/report', '_blank');
    const handleDownloadCSV = () => window.open('http://localhost:8000/api/export', '_blank');

    const finalScore = efficiencyTrend.length > 0 ? Math.max(50, Math.min(100, Math.floor(100 - ((efficiencyTrend[5].pue - 1.1) * 100)))) : 88;

    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)' }}>Sustainability & Impact</h2>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={handleDownloadCSV} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', backgroundColor: '#F1F5F9', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontWeight: '500', fontSize: '14px', cursor: 'pointer' }}>
                        <FileSpreadsheet size={16} /> Export CSV
                    </button>
                    <button onClick={handleDownloadPDF} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', backgroundColor: 'var(--accent-primary)', border: 'none', borderRadius: '6px', color: 'white', fontWeight: '500', fontSize: '14px', cursor: 'pointer' }}>
                        <Download size={16} /> Download PDF Report
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <MetricCard icon={<Leaf size={32} color="var(--accent-primary)" />} label="CO2 Emissions Avoided" value={`${impactMetrics.co2.toLocaleString()}`} unit="kg/mo" />
                <MetricCard icon={<TreePine size={32} color="var(--accent-primary)" />} label="Equivalent Trees Saved" value={`${impactMetrics.trees.toLocaleString()}`} unit="trees" />
                <MetricCard icon={<DollarSign size={32} color="var(--accent-primary)" />} label="Est. Monthly Cost Savings" value={`$${impactMetrics.savings.toLocaleString()}`} unit="" />
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Chart 1: Energy Consumption Mix (Donut) */}
                <div style={chartContainerStyle}>
                    <h3 style={chartTitleStyle}><Zap size={18} color="var(--accent-primary)" /> Energy Consumption Mix (Real-Time)</h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={energyMix} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                                    {energyMix.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                {/* Chart 2: Efficiency Trends with Ambient Correlation */}
                <div style={chartContainerStyle}>
                    <h3 style={chartTitleStyle}><TrendingDown size={18} color="var(--accent-primary)" /> Efficiency vs. Ambient Temperature</h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={efficiencyTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis yAxisId="left" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={[1.0, 1.3]} />
                                <YAxis yAxisId="right" orientation="right" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={{ borderRadius: '8px' }} />
                                <Legend />
                                <Line yAxisId="left" type="monotone" name="PUE (Efficiency)" dataKey="pue" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4 }} />
                                <Line yAxisId="right" type="monotone" name="Ambient Temp (°C)" dataKey="ambient" stroke="#F43F5E" strokeDasharray="5 5" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '40px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '60px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '240px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>Overall Sustainability</h3>
                    <div style={{ position: 'relative', width: '200px', height: '200px' }}>
                        <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F5F9" strokeWidth="10" />
                            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-primary)" strokeWidth="10" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * finalScore / 100)} strokeLinecap="round" />
                        </svg>
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '48px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{finalScore}</span>
                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '500' }}>Out of 100</span>
                        </div>
                    </div>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {[
                        { label: 'Energy Efficiency Score', score: Math.min(100, finalScore + 4) },
                        { label: 'Cooling Optimization Score', score: Math.min(100, finalScore - 3) },
                        { label: 'Workload Balance Score', score: Math.min(100, finalScore + 2) },
                        { label: 'Carbon Reduction Score', score: Math.max(0, finalScore - 4) },
                    ].map(item => (
                        <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '15px', fontWeight: '500', color: 'var(--text-primary)' }}>{item.label}</span>
                                <span style={{ fontSize: '15px', fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--accent-primary)' }}>{item.score}/100</span>
                            </div>
                            <div style={{ height: '6px', backgroundColor: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${item.score}%`, backgroundColor: 'var(--accent-primary)', borderRadius: '3px' }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}

function MetricCard({ icon, label, value, unit }) {
    return (
        <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '32px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ width: '64px', height: '64px', backgroundColor: '#E0F2FE', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {icon}
            </div>
            <div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', fontWeight: '500' }}>{label}</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#0F172A', fontFamily: 'var(--font-mono)' }}>{value} <span style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>{unit}</span></div>
            </div>
        </div>
    );
}

const chartContainerStyle = {
    backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', flex: 1
};

const chartTitleStyle = {
    fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px'
};

export default SustainabilityReport;
