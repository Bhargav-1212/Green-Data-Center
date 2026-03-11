import React, { useState, useEffect } from 'react';
import { Settings, Cpu, Zap, RotateCcw, Activity, ShieldCheck, PlayCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

const getActionColor = (type) => {
    switch (type) {
        case 'Migrate': return { text: '#1D4ED8', bg: '#DBEAFE' }; // Blue
        case 'Cool': return { text: '#0E7490', bg: '#CFFAFE' }; // Cyan
        case 'Suspend': return { text: '#6D28D9', bg: '#EDE9FE' }; // Purple
        case 'Force Cool': return { text: '#0E7490', bg: '#CFFAFE' };
        case 'Override': return { text: '#B45309', bg: '#FEF3C7' }; // Orange
        default: return { text: 'var(--text-muted)', bg: '#F1F5F9' };
    }
};

function AIOptimization() {
    const [engineMode, setEngineMode] = useState('Auto');
    const [actionHistory, setActionHistory] = useState([]);

    const fetchActions = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/actions');
            const mapped = res.data.logs.map(log => ({
                time: log.timestamp,
                type: log.actionType,
                source: log.agent,
                target: log.target,
                reason: 'Automated policy execution', // Hardcoded reason mapping just for UI
                impact: log.impact,
                status: log.status
            }));
            setActionHistory(mapped);
        } catch (error) {
            console.error("Error fetching AI actions:", error);
        }
    };

    useEffect(() => {
        fetchActions();
        const interval = setInterval(fetchActions, 10000); // 10s polling for logs
        return () => clearInterval(interval);
    }, []);


    return (
        <main style={{ padding: '24px', display: 'flex', gap: '24px' }}>
            {/* Left Section: 60% */}
            <div style={{ flex: '6', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* RL Agent Control Panel */}
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    display: 'flex', flexDirection: 'column', gap: '24px'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Cpu size={22} color="var(--accent-primary)" />
                            Reinforcement Learning Agent
                        </h2>
                        <div style={{ display: 'flex', backgroundColor: '#F1F5F9', borderRadius: '8px', padding: '4px' }}>
                            {['Auto', 'Manual', 'Learning'].map(mode => (
                                <button 
                                    key={mode}
                                    onClick={() => setEngineMode(mode)}
                                    style={{
                                        padding: '8px 20px',
                                        backgroundColor: engineMode === mode ? 'var(--surface-light)' : 'transparent',
                                        color: engineMode === mode ? 'var(--accent-primary)' : 'var(--text-secondary)',
                                        borderRadius: '6px',
                                        fontWeight: '600',
                                        border: engineMode === mode ? '1px solid var(--border-light)' : 'none',
                                        boxShadow: engineMode === mode ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                                        cursor: 'pointer',
                                        fontSize: '13px'
                                    }}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
                        {/* Live Reward Gauge */}
                        <div style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ transform: 'rotate(-90deg)' }}>
                                <circle cx="50" cy="50" r="40" fill="none" stroke="#F1F5F9" strokeWidth="12" />
                                <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-primary)" strokeWidth="12" strokeDasharray="251.2" strokeDashoffset="45.2" strokeLinecap="round" />
                            </svg>
                            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <span style={{ fontSize: '36px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>82</span>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '600' }}>Reward Score</span>
                            </div>
                        </div>

                        {/* Stat Cards */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <Activity size={18} color="var(--accent-primary)" />
                                    <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>Total Actions Taken Today</span>
                                </div>
                                <span style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{actionHistory.length || 0}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <RotateCcw size={18} color="var(--accent-primary)" />
                                    <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>Successful Migrations</span>
                                </div>
                                <span style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>38</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <Zap size={18} color="var(--accent-primary)" />
                                    <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>Energy Saved by AI</span>
                                </div>
                                <span style={{ fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>45.2 kWh</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AI Action Log Full */}
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    flex: 1,
                    display: 'flex', flexDirection: 'column'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-primary)' }}>Optimization Actions History</h3>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer' }}>View All &rarr;</span>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', textAlign: 'left' }}>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Time</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Action</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Source</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Target</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Reason</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500' }}>Impact</th>
                                <th style={{ paddingBottom: '12px', fontWeight: '500', textAlign: 'right' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {actionHistory.map((log, i) => (
                                <tr key={i} style={{ borderBottom: i === actionHistory.length - 1 ? 'none' : '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '14px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{log.time}</td>
                                    <td style={{ padding: '14px 0' }}>
                                        <span style={{
                                            color: getActionColor(log.type).text,
                                            backgroundColor: getActionColor(log.type).bg,
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: '10px',
                                            fontWeight: '600',
                                            textTransform: 'uppercase'
                                        }}>
                                            {log.type}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: '500' }}>{log.source}</td>
                                    <td style={{ padding: '14px 0', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{log.target}</td>
                                    <td style={{ padding: '14px 0', color: 'var(--text-secondary)' }}>{log.reason}</td>
                                    <td style={{ padding: '14px 0', fontFamily: 'var(--font-mono)', color: log.impact.startsWith('-') ? 'var(--accent-primary)' : 'var(--accent-amber)' }}>{log.impact}</td>
                                    <td style={{ padding: '14px 0', textAlign: 'right', color: log.status === 'In Progress' ? 'var(--accent-amber)' : 'var(--text-primary)', fontWeight: log.status === 'In Progress' ? '600' : '400' }}>
                                        {log.status}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>

            {/* Right Section: 40% */}
            <div style={{ flex: '4', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '12px',
                    padding: '24px',
                    border: '1px solid var(--border-light)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    flex: 1,
                    display: 'flex', flexDirection: 'column', gap: '32px'
                }}>
                    <h2 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
                        <Settings size={20} color="var(--accent-primary)" />
                        Optimization Settings
                    </h2>

                    {/* Reward Function Weights */}
                    <div>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '20px' }}>Reward Function Weights</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {[
                                { name: 'Energy Weight', value: 85 },
                                { name: 'Thermal Safety Weight', value: 95 },
                                { name: 'Migration Cost Weight', value: 40 },
                                { name: 'Utilization Bonus Weight', value: 60 },
                            ].map(slider => (
                                <div key={slider.name}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>{slider.name}</span>
                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--accent-primary)' }}>{slider.value}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" max="100" 
                                        defaultValue={slider.value}
                                        style={{ width: '100%', accentColor: 'var(--accent-primary)', height: '4px' }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ height: '1px', backgroundColor: 'var(--border-light)', margin: '8px 0' }}></div>

                    {/* Constraint Settings */}
                    <div>
                        <h3 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '20px' }}>Constraint Settings</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {[
                                { name: 'Enable Workload Migration', active: true },
                                { name: 'Enable Cooling Control', active: true },
                                { name: 'Enable Server Suspension', active: true },
                                { name: 'Require Human Approval for Critical', active: false },
                            ].map(setting => (
                                <div key={setting.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>{setting.name}</span>
                                    <div style={{
                                        width: '40px', height: '22px', 
                                        backgroundColor: setting.active ? 'var(--accent-primary)' : '#E2E8F0',
                                        borderRadius: '11px',
                                        position: 'relative', cursor: 'pointer',
                                        transition: 'background-color 0.2s'
                                    }}>
                                        <div style={{
                                            position: 'absolute', top: '2px', left: setting.active ? '20px' : '2px',
                                            width: '18px', height: '18px', backgroundColor: '#FFFFFF', borderRadius: '50%',
                                            transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                                        }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default AIOptimization;
