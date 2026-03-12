import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, XCircle, AlertTriangle, CheckCircle2, Server } from 'lucide-react';

function ApprovalModal() {
    const [pendingActions, setPendingActions] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        const fetchPending = () => {
            axios.get('http://localhost:8000/api/approval/pending')
                .then(res => setPendingActions(res.data.pending))
                .catch(err => console.error("Fetch Pending Error:", err));
        };

        fetchPending();
        const interval = setInterval(fetchPending, 5000); // Check every 5s
        return () => clearInterval(interval);
    }, []);

    const handleDecision = async (id, decision) => {
        setIsProcessing(true);
        try {
            await axios.post('http://localhost:8000/api/approval/decide', {
                action_id: id,
                decision: decision
            });
            // Update local state immediately
            setPendingActions(prev => prev.filter(a => a.id !== id));
        } catch (err) {
            console.error("Decision Error:", err);
            alert("Failed to process decision. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    if (pendingActions.length === 0) return null;

    const currentAction = pendingActions[0];

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '24px'
        }}>
            <div style={{
                backgroundColor: 'var(--surface-light)',
                borderRadius: '16px',
                width: '100%',
                maxWidth: '480px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                border: '1px solid var(--border-light)',
                overflow: 'hidden',
                animation: 'modalSlideUp 0.3s ease-out'
            }}>
                {/* Header */}
                <div style={{
                    padding: '24px',
                    borderBottom: '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: '#FFFBEB' // Warning yellow-ish tint
                }}>
                    <div style={{
                        padding: '10px',
                        backgroundColor: '#FEF3C7',
                        borderRadius: '12px',
                        color: '#D97706'
                    }}>
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)' }}>AI Approval Required</h3>
                        <p style={{ fontSize: '13px', color: '#B45309' }}>Strategic optimization awaiting human verification</p>
                    </div>
                </div>

                {/* Content */}
                <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '16px',
                        backgroundColor: '#F8FAFC',
                        borderRadius: '12px',
                        border: '1px solid var(--border-light)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--accent-primary)',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Server size={20} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Target Server</span>
                                <span style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{currentAction.target}</span>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Optimization</span>
                            <div style={{ 
                                fontSize: '14px', 
                                fontWeight: '700', 
                                color: currentAction.actionType === 'Migrate' ? '#1D4ED8' : (currentAction.actionType === 'Cool' ? '#0E7490' : '#6D28D9'),
                                backgroundColor: currentAction.actionType === 'Migrate' ? '#DBEAFE' : (currentAction.actionType === 'Cool' ? '#CFFAFE' : '#EDE9FE'),
                                padding: '4px 10px',
                                borderRadius: '6px',
                                marginTop: '4px',
                                display: 'inline-block'
                            }}>
                                {currentAction.actionType}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', padding: '16px', backgroundColor: '#FEF2F2', borderRadius: '12px', border: '1px solid #FEE2E2' }}>
                        <AlertTriangle size={20} color="#EF4444" style={{ flexShrink: 0 }} />
                        <p style={{ fontSize: '13px', color: '#991B1B', lineHeight: '1.5' }}>
                            <strong>Analysis:</strong> Critical thermal threshold predicted. AI suggests <strong>{currentAction.actionType}</strong> to mitigate risk and maintain PUE targets.
                        </p>
                    </div>
                </div>

                {/* Footer Actions */}
                <div style={{
                    padding: '20px 24px',
                    backgroundColor: '#F8FAFC',
                    borderTop: '1px solid var(--border-light)',
                    display: 'flex',
                    gap: '12px'
                }}>
                    <button
                        disabled={isProcessing}
                        onClick={() => handleDecision(currentAction.id, 'Reject')}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '10px',
                            border: '1px solid var(--border-light)',
                            backgroundColor: 'white',
                            color: 'var(--text-primary)',
                            fontWeight: '600',
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            transition: 'all 0.2s',
                            opacity: isProcessing ? 0.7 : 1
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#F1F5F9'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                    >
                        <XCircle size={18} color="#64748B" />
                        Reject Action
                    </button>
                    <button
                        disabled={isProcessing}
                        onClick={() => handleDecision(currentAction.id, 'Approve')}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '10px',
                            border: 'none',
                            backgroundColor: '#10B981',
                            color: 'white',
                            fontWeight: '600',
                            fontSize: '14px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.2)',
                            transition: 'all 0.2s',
                            opacity: isProcessing ? 0.7 : 1
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#10B981'}
                    >
                        <CheckCircle2 size={18} />
                        Approve & Execute
                    </button>
                </div>
            </div>
            
            <style>
                {`
                    @keyframes modalSlideUp {
                        from { transform: translateY(20px); opacity: 0; }
                        to { transform: translateY(0); opacity: 1; }
                    }
                `}
            </style>
        </div>
    );
}

export default ApprovalModal;
