import React, { createContext, useContext, useState, useCallback } from 'react';

const BreadcrumbContext = createContext(null);

export const BreadcrumbProvider = ({ children }) => {
    const [items, setItems] = useState([]);

    const setBreadcrumb = useCallback((newItems) => {
        setItems(newItems);
    }, []);

    return (
        <BreadcrumbContext.Provider value={{ items, setBreadcrumb }}>
            {children}
        </BreadcrumbContext.Provider>
    );
};

export const useBreadcrumb = () => {
    const context = useContext(BreadcrumbContext);
    if (!context) {
        throw new Error('useBreadcrumb must be used within BreadcrumbProvider');
    }
    return context;
};