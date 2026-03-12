import React from 'react';
import {
    LayoutDashboard,
    Activity,
    Thermometer,
    Cpu,
    Zap,
    FileText,
    Settings,
    ShieldAlert,
    Wrench,
    Cpu as Microchip
} from 'lucide-react';
import '../index.css';

const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Live Server Monitor', icon: Activity },
    { name: 'Temperature Forecast', icon: Thermometer },
    { name: 'Anomaly Detection', icon: ShieldAlert },
    { name: 'Predictive Maintenance', icon: Wrench },
    { name: 'AI Optimization', icon: Cpu },
    { name: 'Energy Analytics', icon: Zap },
    { name: 'Sustainability Report', icon: FileText },
    { name: 'Settings', icon: Settings },
];

function Sidebar({ activeTab, setActiveTab }) {
    return (
        <div style={{
            width: '260px',
            backgroundColor: '#F1F5F9', // Light theme sidebar background
            borderRight: '1px solid var(--border-light)',
            display: 'flex',
            flexDirection: 'column',
            height: '100%'
        }}>
            {/* Logo Area */}
            <div style={{
                padding: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                borderBottom: '1px solid var(--border-light)'
            }}>
                <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF'
                }}>
                    <Microchip size={20} />
                </div>
                <h1 style={{
                    color: 'var(--text-primary)',
                    fontSize: '18px',
                    fontWeight: '700',
                    letterSpacing: '0.5px'
                }}>
                    GreenDC-AI
                </h1>
            </div>

            {/* Nav Items */}
            <nav style={{ flex: 1, padding: '16px 0' }}>
                {navItems.map((item) => {
                    const isActive = activeTab === item.name;
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.name}
                            onClick={() => setActiveTab(item.name)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 24px',
                                cursor: 'pointer',
                                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                                backgroundColor: 'transparent',
                                borderLeft: `3px solid ${isActive ? 'var(--accent-primary)' : 'transparent'}`,
                                transition: 'all 0.2s ease',
                                fontWeight: isActive ? '600' : '500', // Adjusted weight slightly for light theme
                                fontSize: '14px',
                                opacity: 1 // Removing opacity to use true text-secondary instead
                            }}
                            onMouseEnter={(e) => {
                                if (!isActive) { e.currentTarget.style.color = 'var(--text-primary)'; }
                            }}
                            onMouseLeave={(e) => {
                                if (!isActive) { e.currentTarget.style.color = 'var(--text-secondary)'; }
                            }}
                        >
                            <Icon size={18} />
                            {item.name}
                        </div>
                    );
                })}
            </nav>

            {/* Status Pill */}
            <div style={{ padding: '24px' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    backgroundColor: 'var(--surface-light)',
                    borderRadius: '20px',
                    border: '1px solid var(--border-light)',
                    fontSize: '13px',
                    color: 'var(--text-primary)',
                    fontWeight: '500'
                }}>
                    <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--accent-primary)',
                        boxShadow: 'none'
                    }}></div>
                    AI Engine: Active
                </div>
            </div>

            <style>
                {`
          /* Removed pulse animation to keep the dot steady */
        `}
            </style>
        </div>
    );
}

export default Sidebar;
