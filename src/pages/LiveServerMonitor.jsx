import React, { useState, useEffect } from 'react';
import { Server, AlertTriangle, Moon, Cpu, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useWebSocketData } from '../context/WebSocketContext';
import { useFilterContext } from '../context/FilterContext';
import axios from 'axios';

function LiveServerMonitor() {
    const { statusData } = useWebSocketData();
    const { aiMode } = useFilterContext();
    const [serversData, setServersData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [riskFilter, setRiskFilter] = useState('All');
    const [expandedRow, setExpandedRow] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        if (statusData && statusData.length > 0) {
            // Default to a 1-hour historical trend look since Time Window filter is removed
            let numPoints = 30;
            let intervalMins = 2; 

            const mapped = statusData.map(s => {
                const history = Array.from({ length: numPoints }, (_, j) => {
                    const ago = (numPoints - 1 - j) * intervalMins;
                    const suffix = ago >= 60 ? `${Math.floor(ago/60)}h` : `${ago}m`;
                    return {
                        time: `-${suffix}`,
                        cpu: Math.max(0, Math.min(100, s.cpu_utilization + (Math.random() * 10 - 5))),
                        temp: Math.max(20, Math.min(50, s.temperature + (Math.random() * 2 - 1)))
                    };
                });
                
                return {
                    id: s.server_id,
                    cpu: Math.round(s.cpu_utilization),
                    memory_gb: s.memory_gb || 0,
                    inlet: 22,
                    outlet: Math.round(s.temperature),
                    power: Math.round(s.power_draw),
                    queue: Math.floor(Math.random() * 30),
                    status: s.risk_level,
                    history
                };
            });
            setServersData(mapped);
            setLoading(false);
        }
    }, [statusData]);

    // Filter Logic
    const filteredServers = serversData.filter(s => {
        const matchSearch = s.id.toLowerCase().includes(searchTerm.toLowerCase());
        const matchRisk = riskFilter === 'All' ? true : s.status === riskFilter;
        return matchSearch && matchRisk;
    });

    // KPI Metrics
    const totalServers = serversData.length;
    const atRisk = serversData.filter(s => s.status === 'Warning' || s.status === 'Critical').length;
    const idle = serversData.filter(s => s.status === 'Idle').length;
    const avgCpu = Math.round(serversData.reduce((acc, curr) => acc + curr.cpu, 0) / serversData.length);

    // Shared KPI Card Component (matching Dashboard)
    const KPICard = ({ title, value, icon }) => (
        <div style={{
            backgroundColor: 'var(--surface-light)',
            borderRadius: '12px',
            padding: '24px',
            border: '1px solid var(--border-light)',
            display: 'flex', flexDirection: 'column', gap: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.08)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: '500', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                    {title}
                </h3>
                <div style={{ padding: '8px', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    {icon}
                </div>
            </div>
            <div style={{ fontSize: '28px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {value}
            </div>
        </div>
    );

    const getStatusStyles = (status) => {
        if (status === 'Critical') return { color: 'var(--accent-red)', bg: '#FEE2E2', border: '#EF4444' };
        if (status === 'Warning') return { color: 'var(--accent-amber)', bg: '#FEF3C7', border: '#F59E0B' };
        if (status === 'Idle') return { color: 'var(--text-secondary)', bg: '#F1F5F9', border: 'transparent' };
        return { color: 'var(--accent-primary)', bg: '#E0F2FE', border: '#BAE6FD' }; 
    };

    return (
        <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
                <KPICard title="Total Servers" value={totalServers} icon={<Server size={20} color="var(--accent-primary)" />} />
                <KPICard title="Servers at Risk" value={atRisk} icon={<AlertTriangle size={20} color="var(--accent-amber)" />} />
                <KPICard title="Idle Servers" value={idle} icon={<Moon size={20} color="var(--text-secondary)" />} />
                <KPICard title="Average CPU" value={`${avgCpu}%`} icon={<Cpu size={20} color="var(--accent-primary)" />} />
            </div>

            {/* Main Table Container */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '12px',
                border: '1px solid var(--border-light)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}>
                {/* Search & Filter Bar */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: '12px', top: '10px' }} />
                        <input 
                            type="text" 
                            placeholder="Search Server ID..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 12px 8px 36px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-light)',
                                backgroundColor: '#F8FAFC',
                                color: 'var(--text-primary)',
                                outline: 'none',
                                fontSize: '14px'
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Filter size={16} color="var(--text-secondary)" />
                        <select 
                            value={riskFilter} 
                            onChange={(e) => setRiskFilter(e.target.value)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-light)',
                                backgroundColor: '#F8FAFC',
                                color: 'var(--text-primary)',
                                outline: 'none',
                                fontSize: '14px',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Safe">Safe</option>
                            <option value="Warning">Warning</option>
                            <option value="Critical">Critical</option>
                            <option value="Idle">Idle</option>
                        </select>
                    </div>
                </div>

                {/* Data Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#F1F5F9', color: 'var(--text-secondary)' }}>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>Server ID</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>CPU Usage</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>Memory Usage</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>Temp (In/Out)</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>Power Draw</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>Queue</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500' }}>Status</th>
                                <th style={{ padding: '16px 24px', fontWeight: '500', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredServers.map((server, index) => {
                                const isExpanded = expandedRow === server.id;
                                const statusStyle = getStatusStyles(server.status);
                                return (
                                    <React.Fragment key={server.id}>
                                        <tr 
                                            onClick={() => setExpandedRow(isExpanded ? null : server.id)}
                                            style={{ 
                                                backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC',
                                                borderBottom: '1px solid var(--border-light)',
                                                cursor: 'pointer',
                                                transition: 'background-color 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#FFFFFF' : '#F8FAFC'}
                                        >
                                            <td style={{ padding: '16px 24px', fontFamily: 'var(--font-mono)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                {server.id}
                                            </td>
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '60px', height: '6px', backgroundColor: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${server.status === 'Idle' ? 0 : server.cpu}%`, height: '100%', backgroundColor: 'var(--accent-primary)' }} />
                                                    </div>
                                                    <span style={{ fontFamily: 'var(--font-mono)', width: '35px' }}>
                                                        {server.status === 'Idle' ? '--' : `${server.cpu}%`}
                                                    </span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '60px', height: '6px', backgroundColor: '#E2E8F0', borderRadius: '3px', overflow: 'hidden' }}>
                                                        <div style={{ width: `${server.status === 'Idle' ? 0 : Math.min((server.memory_gb / 128) * 100, 100)}%`, height: '100%', backgroundColor: 'var(--accent-primary)' }} />
                                                    </div>
                                                    <span style={{ fontFamily: 'var(--font-mono)', width: '35px' }}>
                                                        {server.status === 'Idle' ? '--' : `${server.memory_gb.toFixed(0)}GB`}
                                                    </span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px 24px', fontFamily: 'var(--font-mono)', color: server.status === 'Idle' ? 'var(--text-muted)' : 'inherit' }}>
                                                {server.status === 'Idle' ? '-- / --' : (
                                                    <>{server.inlet}° / <span style={{ color: server.outlet > 35 ? 'var(--accent-amber)' : 'inherit' }}>{server.outlet}°</span></>
                                                )}
                                            </td>
                                            <td style={{ padding: '16px 24px', fontFamily: 'var(--font-mono)' }}>{server.power}W</td>
                                            <td style={{ padding: '16px 24px', fontFamily: 'var(--font-mono)' }}>{server.queue}</td>
                                            <td style={{ padding: '16px 24px' }}>
                                                <span style={{
                                                    padding: '4px 8px',
                                                    backgroundColor: statusStyle.bg,
                                                    color: statusStyle.color,
                                                    borderRadius: '6px',
                                                    fontSize: '11px',
                                                    fontWeight: '600',
                                                    textTransform: 'uppercase',
                                                    border: `1px solid ${statusStyle.border}`
                                                }}>
                                                    {server.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px 24px', textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                                <button 
                                                    disabled={aiMode === 'Observation Only'}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        axios.post('http://localhost:8000/api/override', {
                                                            server_id: server.id,
                                                            action: 'Migrate'
                                                        }).then(() => {
                                                            alert(`Successfully MIGRATED workloads from ${server.id}`);
                                                        }).catch(err => alert('Failed to migrate: ' + err.message));
                                                    }}
                                                    style={{ 
                                                        padding: '6px 12px', 
                                                        backgroundColor: aiMode === 'Observation Only' ? '#F1F5F9' : '#F8FAFC', 
                                                        border: '1px solid var(--border-light)', 
                                                        borderRadius: '6px', fontSize: '12px', fontWeight: '500', 
                                                        color: aiMode === 'Observation Only' ? '#CBD5E1' : 'var(--text-secondary)', 
                                                        marginRight: '8px', 
                                                        cursor: aiMode === 'Observation Only' ? 'not-allowed' : 'pointer',
                                                        opacity: aiMode === 'Observation Only' ? 0.6 : 1
                                                    }}
                                                >
                                                    Migrate
                                                </button>
                                                <button 
                                                    disabled={aiMode === 'Observation Only'}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        axios.post('http://localhost:8000/api/override', {
                                                            server_id: server.id,
                                                            action: 'Suspend'
                                                        }).then(() => {
                                                            alert(`Successfully SUSPENDED server ${server.id}`);
                                                        }).catch(err => alert('Failed to suspend: ' + err.message));
                                                    }}
                                                    style={{ 
                                                        padding: '6px 12px', 
                                                        backgroundColor: aiMode === 'Observation Only' ? '#F1F5F9' : '#FEF2F2', 
                                                        border: aiMode === 'Observation Only' ? '1px solid var(--border-light)' : '1px solid #FECACA', 
                                                        borderRadius: '6px', fontSize: '12px', fontWeight: '500', 
                                                        color: aiMode === 'Observation Only' ? '#CBD5E1' : 'var(--accent-red)', 
                                                        cursor: aiMode === 'Observation Only' ? 'not-allowed' : 'pointer',
                                                        opacity: aiMode === 'Observation Only' ? 0.6 : 1
                                                    }}
                                                >
                                                    Suspend
                                                </button>
                                            </td>
                                        </tr>

                                        {/* Expanded Row Content */}
                                        {isExpanded && (
                                            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid var(--border-light)' }}>
                                                <td colSpan="8" style={{ padding: '24px' }}>
                                                    <div style={{ display: 'flex', gap: '24px', height: '160px' }}>
                                                        {/* CPU History Sparkline */}
                                                        <div style={{ flex: 1, backgroundColor: 'var(--surface-light)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                                                            <h4 style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase' }}>CPU Trend (Last 1 Hour)</h4>
                                                            <ResponsiveContainer width="100%" height="100%">
                                                                <AreaChart data={server.history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                                                                    <defs>
                                                                        <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                                                                            <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.15} />
                                                                            <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                                                                        </linearGradient>
                                                                    </defs>
                                                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                                                    <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                                                                    <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                                                                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                                                                    <Area type="monotone" dataKey="cpu" stroke="#0EA5E9" strokeWidth={2} fillOpacity={1} fill="url(#cpuGrad)" />
                                                                </AreaChart>
                                                            </ResponsiveContainer>
                                                        </div>
                                                        {/* Temp History Sparkline */}
                                                        <div style={{ flex: 1, backgroundColor: 'var(--surface-light)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                                                            <h4 style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: '600', textTransform: 'uppercase' }}>Temperature Trend (Last 1 Hour)</h4>
                                                            <ResponsiveContainer width="100%" height="100%">
                                                                <AreaChart data={server.history} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                                                                     <defs>
                                                                        <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                                                                            <stop offset="5%" stopColor={server.status === 'Critical' ? '#EF4444' : '#F59E0B'} stopOpacity={0.15} />
                                                                            <stop offset="95%" stopColor={server.status === 'Critical' ? '#EF4444' : '#F59E0B'} stopOpacity={0} />
                                                                        </linearGradient>
                                                                    </defs>
                                                                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                                                                    <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                                                                    <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} domain={['dataMin - 5', 'dataMax + 5']} />
                                                                    <RechartsTooltip contentStyle={{ backgroundColor: 'var(--surface-light)', border: '1px solid var(--border-light)', borderRadius: '8px' }} />
                                                                    <Area type="monotone" dataKey="temp" stroke={server.status === 'Critical' ? '#EF4444' : '#F59E0B'} strokeWidth={2} fillOpacity={1} fill="url(#tempGrad)" />
                                                                </AreaChart>
                                                            </ResponsiveContainer>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}

export default LiveServerMonitor;
