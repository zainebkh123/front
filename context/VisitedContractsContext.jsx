import React, { createContext, useState, useContext } from 'react';

const VisitedContractsContext = createContext(null);

export const VisitedContractsProvider = ({ children }) => {
    const [visitedContracts, setVisitedContracts] = useState(false);

    return (
        <VisitedContractsContext.Provider value={{ visitedContracts, setVisitedContracts }}>
            {children}
        </VisitedContractsContext.Provider>
    );
};

export const useVisitedContracts = () => {
    const context = useContext(VisitedContractsContext);
    if (!context) {
        throw new Error('useVisitedContracts must be used within VisitedContractsProvider');
    }
    return context;
};