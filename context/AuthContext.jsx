import React, { createContext, useState, useContext, useEffect } from 'react';
import api, { setAccessToken } from '../service/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');

        if (storedUser && token) {
            try {
                setUser(JSON.parse(storedUser));
                setAccessToken(token);
                console.log('✅ Session restaurée');
            } catch (e) {
                console.error('Erreur parsing:', e);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            console.log('Tentative de connexion avec:', email, password);
            const response = await api.post('/api/auth/login', { email, motDePasse: password });
            const { token, ...userData } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));
            setAccessToken(token);
            setUser(userData);

            return { success: true };
        } catch (error) {
            console.error('Erreur login:', error.response?.status, error.response?.data);
            let errorMessage = 'Email ou mot de passe incorrect';
            if (error.response?.status === 403) {
                errorMessage = 'Erreur d\'authentification - Contactez l\'administrateur';
            }
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAccessToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};