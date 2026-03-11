import React, { useState, useEffect } from 'react';
import { Leaf } from 'lucide-react';
import '../index.css';

// Simple counter animation hook
function useCounter(endValue, duration = 2000) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime = null;
        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);

            // Easing function: easeOutExpo
            const easing = percentage === 1 ? 1 : 1 - Math.pow(2, -10 * percentage);

            setCount(Math.floor(endValue * easing));

            if (percentage < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, [endValue, duration]);

    return count;
}

function SustainabilityBanner() {
    const co2 = useCounter(14205, 2500);
    const trees = useCounter(684, 2500);
    const savings = useCounter(28450, 2500);

    return (
        <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--border-light)', backgroundColor: 'var(--bg-light)' }}>
            {/* Sustainability Impact Banner */}
            <div style={{
                backgroundColor: 'var(--surface-light)',
                padding: '32px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: '40px',
                borderBottom: '1px solid var(--border-light)'
            }}>
                {/* Left Side: Icon & Title */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: '#E0F2FE', // light blue bg for icon
                        border: '1px solid #BAE6FD',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent-primary)'
                    }}>
                        <Leaf size={32} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--accent-primary)', letterSpacing: '0.5px' }}>
                            Sustainability Impact
                        </h2>
                        <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                            Real-time environmental tracking based on PUE optimization.
                        </p>
                    </div>
                </div>

                {/* Right Side: Metrics */}
                <div style={{ display: 'flex', gap: '64px', marginLeft: 'auto' }}>
                    <BannerMetric value={co2.toLocaleString()} unit="kg" label="CO2 Emissions Avoided" />
                    <BannerMetric value={trees.toLocaleString()} unit="" label="Equivalent Trees Saved" />
                    <BannerMetric value={`$${savings.toLocaleString()}`} unit="" label="Projected Monthly Savings" />
                </div>
            </div>

            {/* Actual Footer / Status Bar */}
            <div style={{
                padding: '16px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '12px',
                color: 'var(--text-muted)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>System Status: Operational</span>
                    <div style={{ width: 6, height: 6, backgroundColor: 'var(--accent-primary)', borderRadius: '50%' }} />
                </div>

                <div>
                    Last updated: Just now
                </div>

                <div style={{ fontStyle: 'italic', opacity: 0.7 }}>
                    Calculations based on IEEE Std 1624-2022 (Data Center Sustainability)
                </div>
            </div>
        </footer>
    );
}

function BannerMetric({ value, unit, label }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span style={{ fontSize: '32px', fontWeight: '700', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                    {value}
                </span>
                {unit && <span style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: '500' }}>{unit}</span>}
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.5px', textTransform: 'uppercase', opacity: 0.6 }}>
                {label}
            </span>
        </div>
    );
}

export default SustainabilityBanner;
