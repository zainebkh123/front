import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { SelectedContratProvider } from './context/SelectedContratContext';
import { VisitedContractsProvider } from './context/VisitedContractsContext';
import { BreadcrumbProvider } from './context/BreadcrumbContext';
import Login from './components/login';
import Layout from './components/Layout';
import ClientSearch from './components/ClientSearch';
import ClientContracts from './components/ClientContracts';
import DeplacementForm from './components/DeplacementForm';
import MetierConfiguration from './components/MetierConfiguration';
import DemandesValidation from './components/DemandesValidation';
import HistoriqueContrats from './components/HistoriqueContrats';
import Home from './components/Home';
import './App.css';

function App() {
    const { user, loading } = useAuth();

    if (loading) return <div style={homeStyles.loading}>Chargement...</div>;

    if (!user) {
        return <Login />;
    }

    return (
        <Router>
            <BreadcrumbProvider>
                <VisitedContractsProvider>
                    <SelectedContratProvider>
                        <Routes>
                            <Route path="/" element={<Layout />}>
                                <Route index element={<Home />} />
                                <Route path="recherche-client" element={<ClientSearch />} />
                                <Route path="clients/:clientId/contrats" element={<ClientContracts />} />
                                <Route path="deplacement" element={<DeplacementForm />} />
                                <Route path="validations" element={<DemandesValidation />} />
                                <Route path="historique" element={<HistoriqueContrats />} />
                                {user.role === 'UTILISATEUR_METIER' && (
                                    <Route path="configuration" element={<MetierConfiguration />} />
                                )}
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Route>
                        </Routes>
                    </SelectedContratProvider>
                </VisitedContractsProvider>
            </BreadcrumbProvider>
        </Router>
    );
}

const homeStyles = {
    loading: {
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        color: '#000000',
    },
};

export default App;