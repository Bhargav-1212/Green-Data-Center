import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const FilterContext = createContext(null);

export const FilterProvider = ({ children }) => {
    const [dateRange, setDateRange] = useState('Today (Live)');
    const [zone, setZone] = useState('Rack Area B (High Density)');
    const [aiMode, setAiMode] = useState('Auto-Optimize');

    useEffect(() => {
        // Sync AI mode to backend
        axios.post('http://localhost:8000/api/settings/mode', { mode: aiMode })
            .catch(err => console.error("Failed to sync AI mode:", err));
    }, [aiMode]);

    return (
        <FilterContext.Provider value={{
            dateRange, setDateRange,
            zone, setZone,
            aiMode, setAiMode
        }}>
            {children}
        </FilterContext.Provider>
    );
};

export const useFilterContext = () => {
    const context = useContext(FilterContext);
    if (!context) {
        throw new Error('useFilterContext must be used within a FilterProvider');
    }
    return context;
};
