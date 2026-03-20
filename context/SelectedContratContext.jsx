import React, { createContext, useState, useContext } from 'react';

const SelectedContratContext = createContext(null);

export const SelectedContratProvider = ({ children }) => {
    const [selectedContratId, setSelectedContratId] = useState(null);

    return (
        <SelectedContratContext.Provider value={{ selectedContratId, setSelectedContratId }}>
            {children}
        </SelectedContratContext.Provider>
    );
};

export const useSelectedContrat = () => {
    const context = useContext(SelectedContratContext);
    if (!context) {
        throw new Error('useSelectedContrat must be used within SelectedContratProvider');
    }
    return context;
};