import React, { useState, useEffect } from 'react';
import { Settings, Cpu, Zap, RotateCcw, Activity, ShieldCheck, PlayCircle, AlertCircle } from 'lucide-react';
import { useWebSocketData } from '../context/WebSocketContext';
import { useFilterContext } from '../context/FilterContext';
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
    const { actionLogs, facilityData } = useWebSocketData();
    const { aiMode, setAiMode } = useFilterContext();
    const [actionHistory, setActionHistory] = useState([]);
    
    // Sliders
    const [weights, setWeights] = useState({
        energy: 85,
        thermal: 95,
        migration: 40,
        utilization: 60
    });

    // Toggles
    const [constraints, setConstraints] = useState({
        migration: true,
        cooling: true,
        suspension: true,
        approval: false
    });

    useEffect(() => {
        if (actionLogs && actionLogs.length > 0) {
            const mapped = actionLogs.map(log => ({
                time: log.timestamp,
                type: log.actionType,
                source: log.agent,
                target: log.target,
                reason: 'Automated policy execution',
                impact: log.impact,
                status: log.status
            }));
            setActionHistory(mapped);
        }
    }, [actionLogs]);

    useEffect(() => {
        // Fetch current approval setting
        axios.get('http://localhost:8000/api/settings/approval')
            .then(res => {
                setConstraints(prev => ({ ...prev, approval: res.data.approval_required }));
            })
            .catch(err => console.error(err));
    }, []);

    const toggleApproval = () => {
        const newValue = !constraints.approval;
        setConstraints({ ...constraints, approval: newValue });
        
        axios.post('http://localhost:8000/api/settings/approval', { enabled: newValue })
            .catch(err => {
                console.error(err);
                // Revert on error
                setConstraints(prev => ({ ...prev, approval: !newValue }));
            });
    };


    return (
        <main style={{ padding: '24px', display: 'flex', gap: '24px' }}>
            {/* Left Section: 60% */}
            <div style={{ flex: '6', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Facility Performance Panel (Replaced RL Agent) */}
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
                            <Activity size={22} color="var(--accent-primary)" />
                            Real-Time Facility Performance
                        </h2>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>Live dataset feed</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                        {/* Inlet Temperature Card */}
                        <div style={{ padding: '20px', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Inlet Temperature</span>
                            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                                {facilityData?.Inlet_Temperature?.toFixed(1) || '--'}°C
                            </div>
                        </div>

                        {/* Cooling Power Card */}
                        <div style={{ padding: '20px', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Cooling Power</span>
                            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--accent-primary)', fontFamily: 'var(--font-mono)' }}>
                                {facilityData?.Cooling_Unit_Power_kW?.toFixed(2) || '--'} kW
                            </div>
                        </div>

                        {/* Chiller Usage Card */}
                        <div style={{ padding: '20px', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Chiller Usage</span>
                            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                                {facilityData?.Chiller_Usage?.toFixed(1) || '--'}%
                            </div>
                        </div>

                        {/* Energy Cost Card */}
                        <div style={{ padding: '20px', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Total Energy Cost</span>
                            <div style={{ fontSize: '32px', fontWeight: '700', color: '#10B981', fontFamily: 'var(--font-mono)' }}>
                                ${facilityData?.Total_Energy_Cost?.toFixed(2) || '--'}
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
                                { id: 'energy', name: 'Energy Weight', value: weights.energy },
                                { id: 'thermal', name: 'Thermal Safety Weight', value: weights.thermal },
                                { id: 'migration', name: 'Migration Cost Weight', value: weights.migration },
                                { id: 'utilization', name: 'Utilization Bonus Weight', value: weights.utilization },
                            ].map(slider => (
                                <div key={slider.id}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' }}>{slider.name}</span>
                                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--accent-primary)' }}>{slider.value}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" max="100" 
                                        value={slider.value}
                                        onChange={(e) => setWeights({...weights, [slider.id]: parseInt(e.target.value)})}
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
                                { id: 'migration', name: 'Enable Workload Migration', active: constraints.migration },
                                { id: 'cooling', name: 'Enable Cooling Control', active: constraints.cooling },
                                { id: 'suspension', name: 'Enable Server Suspension', active: constraints.suspension },
                                { id: 'approval', name: 'Require Human Approval for Critical', active: constraints.approval },
                            ].map(setting => (
                                <div key={setting.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>{setting.name}</span>
                                    <div 
                                        onClick={setting.id === 'approval' ? toggleApproval : () => setConstraints({...constraints, [setting.id]: !setting.active})}
                                        style={{
                                            width: '40px', height: '22px', 
                                            backgroundColor: setting.active ? 'var(--accent-primary)' : '#E2E8F0',
                                            borderRadius: '11px',
                                            position: 'relative', cursor: 'pointer',
                                            transition: 'background-color 0.2s'
                                        }}
                                    >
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
