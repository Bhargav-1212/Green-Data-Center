import React from 'react';
import { Leaf, TreePine, DollarSign, BarChart2, TrendingDown } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const monthlyCO2 = [
    { month: 'Oct', avoided: 450 },
    { month: 'Nov', avoided: 520 },
    { month: 'Dec', avoided: 610 },
    { month: 'Jan', avoided: 590 },
    { month: 'Feb', avoided: 680 },
    { month: 'Mar', avoided: 750 },
];

const monthlyPUE = [
    { month: 'Oct', pue: 1.45 },
    { month: 'Nov', pue: 1.38 },
    { month: 'Dec', pue: 1.32 },
    { month: 'Jan', pue: 1.34 },
    { month: 'Feb', pue: 1.28 },
    { month: 'Mar', pue: 1.22 },
];

function SustainabilityReport() {
    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Row 1: Impact Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '32px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ width: '64px', height: '64px', backgroundColor: '#E0F2FE', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Leaf size={32} color="var(--accent-primary)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', fontWeight: '500' }}>CO2 Emissions Avoided</div>
                        <div style={{ fontSize: '36px', fontWeight: '700', color: '#0F172A', fontFamily: 'var(--font-mono)' }}>3,600 <span style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>kg</span></div>
                    </div>
                </div>
                
                <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '32px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ width: '64px', height: '64px', backgroundColor: '#E0F2FE', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <TreePine size={32} color="var(--accent-primary)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', fontWeight: '500' }}>Equivalent Trees Saved</div>
                        <div style={{ fontSize: '36px', fontWeight: '700', color: '#0F172A', fontFamily: 'var(--font-mono)' }}>164 <span style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>trees</span></div>
                    </div>
                </div>
                
                <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '32px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div style={{ width: '64px', height: '64px', backgroundColor: '#E0F2FE', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <DollarSign size={32} color="var(--accent-primary)" />
                    </div>
                    <div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px', fontWeight: '500' }}>Est. Monthly Cost Savings</div>
                        <div style={{ fontSize: '36px', fontWeight: '700', color: '#0F172A', fontFamily: 'var(--font-mono)' }}>$4,250</div>
                    </div>
                </div>
            </div>

            {/* Row 2: Charts */}
            <div style={{ display: 'flex', gap: '24px' }}>
                <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', flex: 1 }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BarChart2 size={18} color="var(--accent-primary)" />
                        Monthly CO2 Avoided (kg)
                    </h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyCO2} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip cursor={{ fill: '#F8FAFC' }} contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                                <Bar dataKey="avoided" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', flex: 1 }}>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingDown size={18} color="var(--accent-primary)" />
                        PUE Improvement Trend
                    </h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyPUE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} domain={[1.0, 1.6]} />
                                <Tooltip contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                                <ReferenceLine y={1.2} stroke="var(--accent-primary)" strokeDasharray="5 5" label={{ position: 'insideTopLeft', value: 'Target: 1.2', fill: 'var(--text-secondary)', fontSize: 12, opacity: 0.8 }} />
                                <Line type="monotone" dataKey="pue" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--surface-light)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Row 3: Score Card */}
            <div style={{ backgroundColor: 'var(--surface-light)', borderRadius: '12px', padding: '40px', border: '1px solid var(--border-light)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: '60px' }}>
                {/* Gauge Left */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '240px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>Overall Sustainability</h3>
                    <div style={{ position: 'relative', width: '200px', height: '200px' }}>
                        <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F5F9" strokeWidth="10" />
                            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-primary)" strokeWidth="10" strokeDasharray="251.2" strokeDashoffset="30.14" strokeLinecap="round" />
                        </svg>
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '48px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>88</span>
                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '500' }}>Out of 100</span>
                        </div>
                    </div>
                </div>

                {/* Bars Right */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {[
                        { label: 'Energy Efficiency Score', score: 92 },
                        { label: 'Cooling Optimization Score', score: 85 },
                        { label: 'Workload Balance Score', score: 90 },
                        { label: 'Carbon Reduction Score', score: 84 },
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

export default SustainabilityReport;
