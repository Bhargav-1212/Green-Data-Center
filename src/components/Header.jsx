import React, { useState, useEffect } from 'react';
import { Bell, ChevronDown, Calendar, Database, Clock, Zap, X, Check, Activity } from 'lucide-react';
import axios from 'axios';
import { useFilterContext } from '../context/FilterContext';
import '../index.css';

function Header() {
    const [time, setTime] = useState(new Date());
    const { dateRange, setDateRange, zone, setZone, aiMode, setAiMode } = useFilterContext();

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
                    icon={<Database size={16} color="var(--text-secondary)" />} 
                    label="Zone" 
                    value={zone}
                    setValue={setZone}
                    options={['All Zones', 'Rack Area A', 'Rack Area B (High Density)', 'Rack Area C']}
                />
                <div style={{ marginLeft: 'auto' }}>
                    <FilterDropdown 
                        icon={<Zap size={16} color="var(--accent-primary)" />} 
                        label="AI Mode" 
                        value={aiMode}
                        setValue={setAiMode}
                        highlight={true} 
                        options={['Auto-Optimize', 'Manual Override', 'Observation Only']}
                    />
                </div>
            </div>
        </div>
    );
}

function FilterDropdown({ icon, label, value, setValue, options, highlight }) {
    const [isOpen, setIsOpen] = useState(false);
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
    const [auditLogs, setAuditLogs] = useState([]);
    const [readIds, setReadIds] = useState(new Set());

    useEffect(() => {
        const fetchAudit = () => {
            axios.get('http://localhost:8000/api/audit')
                .then(res => setAuditLogs(res.data.audit_logs))
                .catch(err => console.error(err));
        };
        fetchAudit();
        const interval = setInterval(fetchAudit, 10000); // 10s polling
        return () => clearInterval(interval);
    }, []);

    const unreadCount = auditLogs.filter(l => !readIds.has(l.id)).length;

    const markAllRead = () => {
        const newRead = new Set(readIds);
        auditLogs.forEach(l => newRead.add(l.id));
        setReadIds(newRead);
    };

    const markRead = (id) => {
        const newRead = new Set(readIds);
        newRead.add(id);
        setReadIds(newRead);
    };

    return (
        <div className="notif-dropdown" style={{ position: 'relative' }}>
            <div onClick={() => setIsOpen(true)} style={{ position: 'relative', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <Bell size={24} />
                {unreadCount > 0 && (
                    <div style={{
                        position: 'absolute', top: '-4px', right: '-4px', width: '18px', height: '18px',
                        backgroundColor: '#EF4444', borderRadius: '50%', color: 'white', fontSize: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold',
                        border: '2px solid var(--surface-light)'
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </div>
                )}
            </div>

            {/* Slide-in Overlay */}
            {isOpen && (
                <div style={{
                    position: 'fixed', top: 0, right: 0, bottom: 0, width: '400px',
                    backgroundColor: 'var(--surface-light)', boxShadow: '-4px 0 15px rgba(0,0,0,0.1)',
                    zIndex: 1000, display: 'flex', flexDirection: 'column',
                    transform: 'translateX(0)', transition: 'transform 0.3s ease-in-out',
                    borderLeft: '1px solid var(--border-light)'
                }}>
                    <div style={{ padding: '24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Bell size={20} color="var(--accent-primary)" />
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-primary)' }}>Notification Center</h3>
                        </div>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                            <span 
                                onClick={async () => {
                                    if(window.confirm("Clear all notifications?")) {
                                        try {
                                            await axios.delete('http://localhost:8000/api/audit/clear');
                                            setAuditLogs([]);
                                        } catch (err) {
                                            console.error(err);
                                        }
                                    }
                                }} 
                                style={{ fontSize: '12px', color: '#EF4444', cursor: 'pointer', fontWeight: '500' }}
                            >
                                Delete All
                            </span>
                            <span onClick={markAllRead} style={{ fontSize: '12px', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: '500' }}>Mark all read</span>
                            <X size={20} color="var(--text-secondary)" cursor="pointer" onClick={() => setIsOpen(false)} />
                        </div>
                    </div>
                    
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', backgroundColor: '#F8FAFC' }}>
                        {auditLogs.length === 0 ? (
                            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No recent events.</div>
                        ) : (
                            auditLogs.map(log => {
                                const isUnread = !readIds.has(log.id);
                                return (
                                    <div key={log.id} 
                                        onClick={() => markRead(log.id)}
                                        style={{ 
                                            padding: '16px 24px', 
                                            borderBottom: '1px solid var(--border-light)', 
                                            backgroundColor: isUnread ? '#FFFFFF' : 'transparent',
                                            cursor: 'pointer',
                                            borderLeft: isUnread ? '3px solid var(--accent-primary)' : '3px solid transparent',
                                            transition: 'background-color 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = isUnread ? '#F1F5F9' : '#F1F5F9'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = isUnread ? '#FFFFFF' : 'transparent'}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                            <div style={{ fontSize: '14px', fontWeight: isUnread ? '600' : '500', color: 'var(--text-primary)' }}>{log.action_type}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{new Date(log.timestamp).toLocaleTimeString()}</div>
                                        </div>
                                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>{log.trigger_reason}</div>
                                        
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', padding: '2px 8px', backgroundColor: '#E2E8F0', borderRadius: '4px' }}>
                                                {log.target || 'System'}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: log.outcome === 'Success' ? '#10B981' : 'var(--text-secondary)' }}>
                                                {log.outcome === 'Success' && <Check size={12} />}
                                                {log.outcome}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
            
            {/* Backdrop */}
            {isOpen && (
                <div 
                    onClick={() => setIsOpen(false)}
                    style={{ position: 'fixed', top: 0, left: 0, right: '400px', bottom: 0, backgroundColor: 'rgba(0,0,0,0.2)', zIndex: 999 }}
                />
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
