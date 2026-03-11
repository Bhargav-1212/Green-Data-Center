import React, { useState } from 'react';
import { Save, RefreshCw } from 'lucide-react';

function Settings() {
    const [toggles, setToggles] = useState({
        emailAlerts: true,
        popupAlerts: false,
        dailySummary: true,
        autoRefresh: true,
        showConfidence: false
    });

    const handleToggle = (key) => setToggles(p => ({ ...p, [key]: !p[key] }));

    const Divider = () => <div style={{ height: '1px', backgroundColor: 'var(--border-light)', margin: '32px 0' }}></div>;

    const Label = ({ children }) => <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)', marginBottom: '8px' }}>{children}</label>;

    const Input = (props) => (
        <input 
            {...props}
            style={{ 
                width: '100%', maxWidth: '300px', padding: '10px 14px', borderRadius: '8px',
                border: '1px solid var(--border-light)', backgroundColor: '#F8FAFC',
                color: 'var(--text-primary)', fontSize: '14px', outline: 'none',
                transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border-light)'}
        />
    );

    const Select = (props) => (
        <select 
            {...props}
            style={{ 
                width: '100%', maxWidth: '300px', padding: '10px 14px', borderRadius: '8px',
                border: '1px solid var(--border-light)', backgroundColor: '#F8FAFC',
                color: 'var(--text-primary)', fontSize: '14px', outline: 'none', cursor: 'pointer'
            }}
        >
            {props.children}
        </select>
    );

    const ToggleSwitch = ({ label, checkedKey }) => (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '400px', marginBottom: '16px' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}>{label}</span>
            <div 
                onClick={() => handleToggle(checkedKey)}
                style={{
                    width: '40px', height: '22px', 
                    backgroundColor: toggles[checkedKey] ? 'var(--accent-primary)' : '#E2E8F0',
                    borderRadius: '11px', position: 'relative', cursor: 'pointer', transition: 'background-color 0.2s'
                }}
            >
                <div style={{
                    position: 'absolute', top: '2px', left: toggles[checkedKey] ? '20px' : '2px',
                    width: '18px', height: '18px', backgroundColor: '#FFFFFF', borderRadius: '50%',
                    transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                }}></div>
            </div>
        </div>
    );

    return (
        <main style={{ padding: '24px', display: 'flex', justifyContent: 'center' }}>
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                width: '100%',
                maxWidth: '800px',
                padding: '40px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#0F172A' }}>Platform Settings</h2>
                    <button style={{ 
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '10px 20px', backgroundColor: 'var(--accent-primary)', color: '#FFFFFF',
                        borderRadius: '8px', fontWeight: '600', fontSize: '14px', border: 'none', cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(14, 165, 233, 0.2)'
                    }}>
                        <Save size={18} />
                        Save Changes
                    </button>
                </div>

                {/* Section 1: System Config */}
                <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0F172A', marginBottom: '20px' }}>System Configuration</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div>
                            <Label>Data Collection Interval (s)</Label>
                            <Input type="number" defaultValue={5} />
                        </div>
                        <div>
                            <Label>Forecast Horizon (min)</Label>
                            <Input type="number" defaultValue={15} />
                        </div>
                        <div>
                            <Label>Risk Threshold: Warning (°C)</Label>
                            <Input type="number" defaultValue={35} />
                        </div>
                        <div>
                            <Label>Risk Threshold: Critical (°C)</Label>
                            <Input type="number" defaultValue={40} />
                        </div>
                    </div>
                </div>

                <Divider />

                {/* Section 2: Model Settings */}
                <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0F172A', marginBottom: '20px' }}>Model Settings</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <div>
                            <Label>Active LSTM Model Version</Label>
                            <Select>
                                <option>v2.4.1 (Stable)</option>
                                <option>v2.5.0-beta</option>
                                <option>v2.3.9</option>
                            </Select>
                        </div>
                        <div>
                            <Label>Gradient Boosting Model Version</Label>
                            <Select>
                                <option>v1.8.2 (Stable)</option>
                                <option>v1.9.0-rc1</option>
                            </Select>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button style={{ 
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '8px 16px', backgroundColor: 'transparent', color: 'var(--accent-primary)',
                            borderRadius: '6px', fontWeight: '600', fontSize: '13px', border: '1px solid var(--accent-primary)', cursor: 'pointer'
                        }}>
                            <RefreshCw size={14} />
                            Retrain Now
                        </button>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Last retrained: Today at 04:00 AM</span>
                    </div>
                </div>

                <Divider />

                {/* Section 3: Notification Settings */}
                <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0F172A', marginBottom: '20px' }}>Notification Settings</h3>
                    <ToggleSwitch label="Email Alerts on Critical Events" checkedKey="emailAlerts" />
                    <ToggleSwitch label="Dashboard Popup Alerts" checkedKey="popupAlerts" />
                    <ToggleSwitch label="Daily Summary Report" checkedKey="dailySummary" />
                    
                    <div style={{ marginTop: '24px' }}>
                        <Label>Alert Email Address</Label>
                        <Input type="email" defaultValue="admin@greendc.ai" style={{ width: '100%', maxWidth: '400px', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: '#F8FAFC', color: 'var(--text-primary)', fontSize: '14px', outline: 'none' }} />
                    </div>
                </div>

                <Divider />

                {/* Section 4: Display Settings */}
                <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0F172A', marginBottom: '20px' }}>Display Settings</h3>
                    <ToggleSwitch label="Auto Refresh Dashboard" checkedKey="autoRefresh" />
                    <ToggleSwitch label="Show AI Confidence Scores on Heatmap" checkedKey="showConfidence" />
                    
                    <div style={{ marginTop: '24px', maxWidth: '400px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <Label>Refresh Interval</Label>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: 'var(--accent-primary)' }}>10s</span>
                        </div>
                        <input 
                            type="range" 
                            min="5" max="60" 
                            defaultValue="10"
                            style={{ width: '100%', accentColor: 'var(--accent-primary)', height: '4px' }}
                        />
                    </div>
                </div>

            </div>
        </main>
    );
}

export default Settings;
