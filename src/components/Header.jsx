import React, { useState, useEffect } from 'react';
import { Bell, ChevronDown, Calendar, Database, Clock, Zap } from 'lucide-react';
import '../index.css';

function Header() {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            borderBottom: '1px solid var(--border-light)',
            backgroundColor: 'var(--surface-light)'
        }}>
            {/* Top Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '20px 24px'
            }}>
                {/* Title Area */}
                <div>
                    <h2 style={{
                        fontSize: '22px',
                        color: 'var(--text-primary)',
                        fontWeight: '600',
                        marginBottom: '4px'
                    }}>
                        Green Data Center — Live Intelligence Dashboard
                    </h2>
                    <p style={{
                        fontSize: '14px',
                        color: 'var(--text-secondary)'
                    }}>
                        AI-driven workload and cooling optimization
                    </p>
                </div>

                {/* Right Actions */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '24px'
                }}>
                    {/* Live Clock */}
                    <div style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '18px',
                        color: 'var(--accent-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: '#E0F2FE',
                        padding: '8px 16px',
                        borderRadius: '6px',
                        border: '1px solid #BAE6FD'
                    }}>
                        <Clock size={16} />
                        {time.toLocaleTimeString([], { hour12: false })}
                    </div>

                    {/* Notifications */}
                    <NotificationDropdown />

                    {/* User Profile */}
                    <ProfileDropdown />
                </div>
            </div>

            {/* Filter Bar */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '12px 24px',
                borderTop: '1px solid var(--border-light)',
                backgroundColor: '#F8FAFC'
            }}>
                <FilterDropdown 
                    icon={<Calendar size={16} color="var(--text-secondary)" />} 
                    label="Date Range" 
                    initialValue="Today (Live)" 
                    options={['Today (Live)', 'Yesterday', 'Last 7 Days', 'Last 30 Days']}
                />
                <FilterDropdown 
                    icon={<Database size={16} color="var(--text-secondary)" />} 
                    label="Zone" 
                    initialValue="Rack Area B (High Density)" 
                    options={['All Zones', 'Rack Area A', 'Rack Area B (High Density)', 'Rack Area C']}
                />
                <FilterDropdown 
                    icon={<Clock size={16} color="var(--text-secondary)" />} 
                    label="Time Window" 
                    initialValue="Last 1 Hour" 
                    options={['Last 15 Mins', 'Last 1 Hour', 'Last 12 Hours', 'Last 24 Hours']}
                />
                <div style={{ marginLeft: 'auto' }}>
                    <FilterDropdown 
                        icon={<Zap size={16} color="var(--accent-primary)" />} 
                        label="AI Mode" 
                        initialValue="Auto-Optimize" 
                        highlight={true} 
                        options={['Auto-Optimize', 'Manual Override', 'Observation Only']}
                    />
                </div>
            </div>
        </div>
    );
}

function FilterDropdown({ icon, label, initialValue, options, highlight }) {
    const [isOpen, setIsOpen] = useState(false);
    const [value, setValue] = useState(initialValue);
    const [hover, setHover] = useState(false);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isOpen && !event.target.closest('.filter-dropdown')) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className="filter-dropdown" style={{ position: 'relative' }}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    backgroundColor: highlight ? '#E0F2FE' : (hover ? '#F1F5F9' : 'transparent'),
                    border: `1px solid ${highlight ? '#BAE6FD' : 'var(--border-light)'}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    color: highlight ? 'var(--accent-primary)' : 'var(--text-primary)',
                    fontSize: '13px',
                    transition: 'all 0.2s',
                    boxShadow: highlight ? 'none' : (hover ? '0 1px 2px rgba(0,0,0,0.05)' : 'none')
                }}
            >
                <div>
                    {icon}
                </div>
                <span style={{ color: 'var(--text-secondary)', marginRight: '4px' }}>{label}:</span>
                <span style={{ fontWeight: '600' }}>{value}</span>
                <ChevronDown size={14} style={{ marginLeft: '4px', color: 'var(--text-secondary)' }} />
            </div>
            
            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    marginTop: '8px',
                    backgroundColor: 'var(--surface-light)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
                    width: 'max-content',
                    minWidth: '200px',
                    zIndex: 50,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {options.map(opt => (
                        <div 
                            key={opt}
                            onClick={() => {
                                setValue(opt);
                                setIsOpen(false);
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            style={{
                                padding: '10px 16px',
                                fontSize: '13px',
                                color: opt === value ? 'var(--accent-primary)' : 'var(--text-primary)',
                                fontWeight: opt === value ? '600' : '400',
                                cursor: 'pointer',
                                transition: 'background-color 0.15s',
                                borderLeft: `3px solid ${opt === value ? 'var(--accent-primary)' : 'transparent'}`
                            }}
                        >
                            {opt}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function NotificationDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isOpen && !event.target.closest('.notif-dropdown')) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className="notif-dropdown" style={{ position: 'relative' }}>
            <div onClick={() => setIsOpen(!isOpen)} style={{ position: 'relative', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <Bell size={24} />
                <div style={{
                    position: 'absolute', top: '0', right: '0', width: '8px', height: '8px',
                    backgroundColor: '#EF4444', borderRadius: '50%', border: '2px solid var(--surface-light)'
                }} />
            </div>

            {isOpen && (
                <div style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: '12px', width: '300px',
                    backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)',
                    borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', zIndex: 50,
                    display: 'flex', flexDirection: 'column', overflow: 'hidden'
                }}>
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--border-light)', fontWeight: '600', color: 'var(--text-primary)' }}>
                        Notifications (2 New)
                    </div>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)', backgroundColor: '#F8FAFC', cursor: 'pointer' }}>
                        <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)' }}>Critical Temperature Alert</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>SVR-12 approaching 40°C threshold.</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>2 mins ago</div>
                    </div>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)', backgroundColor: '#F8FAFC', cursor: 'pointer' }}>
                        <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)' }}>AI Migration Complete</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Successfully migrated workloads to Rack B.</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>15 mins ago</div>
                    </div>
                    <div style={{ padding: '12px 16px', cursor: 'pointer' }}>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>System backup successful</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>3 hours ago</div>
                    </div>
                    <div style={{ padding: '12px', textAlign: 'center', borderTop: '1px solid var(--border-light)', fontSize: '12px', color: 'var(--accent-primary)', fontWeight: '500', cursor: 'pointer', backgroundColor: '#F8FAFC' }}>
                        Mark all as read
                    </div>
                </div>
            )}
        </div>
    );
}

function ProfileDropdown() {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isOpen && !event.target.closest('.profile-dropdown')) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    return (
        <div className="profile-dropdown" style={{ position: 'relative' }}>
            <div onClick={() => setIsOpen(!isOpen)} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <div style={{
                    width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#F1F5F9',
                    border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', color: 'var(--accent-primary)', fontWeight: '600', fontSize: '14px'
                }}>
                    AU
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>Admin User</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>System Operator</span>
                </div>
            </div>

            {isOpen && (
                <div style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: '12px', width: '200px',
                    backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)',
                    borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', zIndex: 50,
                    display: 'flex', flexDirection: 'column', overflow: 'hidden'
                }}>
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--border-light)' }}>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>Admin User</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>admin@greendc.ai</div>
                    </div>
                    <div style={{ padding: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <div style={{ padding: '8px', fontSize: '13px', color: 'var(--text-primary)', cursor: 'pointer', borderRadius: '4px' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>My Account</div>
                        <div style={{ padding: '8px', fontSize: '13px', color: 'var(--text-primary)', cursor: 'pointer', borderRadius: '4px' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#F8FAFC'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>API Keys</div>
                    </div>
                    <div style={{ padding: '8px' }}>
                        <div style={{ padding: '8px', fontSize: '13px', color: 'var(--accent-red)', cursor: 'pointer', borderRadius: '4px' }} onMouseEnter={(e) => e.target.style.backgroundColor = '#FEF2F2'} onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>Sign Out</div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Header;
