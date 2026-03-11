import React from 'react';
import KPISection from '../components/KPISection';
import HeatmapSection from '../components/HeatmapSection';
import ChartsSection from '../components/ChartsSection';
import BottomPanels from '../components/BottomPanels';
import SustainabilityBanner from '../components/SustainabilityBanner';

function Dashboard() {
    return (
        <>
            <main style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <KPISection />

                <div style={{ display: 'flex', gap: '24px' }}>
                    <div style={{ flex: '6' }}>
                        <HeatmapSection />
                    </div>
                    <div style={{ flex: '4', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <ChartsSection />
                    </div>
                </div>

                <BottomPanels />

            </main>

            <SustainabilityBanner />
        </>
    );
}

export default Dashboard;
