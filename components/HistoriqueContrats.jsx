import React, { useEffect, useState } from 'react';
import api from '../service/api';
import { useBreadcrumb } from '../context/BreadcrumbContext';

const HistoriqueContrats = () => {
    const [historique, setHistorique] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { setBreadcrumb } = useBreadcrumb();

    const formatContratNum = (num) => `CONT${String(num).padStart(5, '0')}`;

    useEffect(() => {
        setBreadcrumb([
            { path: '/recherche-client', label: 'Recherche client' },
            { path: '/historique', label: 'Historique' }
        ]);
    }, [setBreadcrumb]);

    useEffect(() => {
        fetchHistorique();
    }, []);

    const fetchHistorique = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/contrats/historique');
            setHistorique(response.data);
        } catch (err) {
            setError('Erreur lors du chargement de l\'historique');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={styles.loading}>Chargement...</div>;
    if (error) return <div style={styles.error}>{error}</div>;

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Historique des contrats désactivés</h1>
            {historique.length === 0 ? (
                <div style={styles.noData}>Aucun contrat désactivé</div>
            ) : (
                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>N° Contrat</th>
                            <th style={styles.th}>Date activation</th>
                            <th style={styles.th}>Date désactivation</th>
                            <th style={styles.th}>Ancien client</th>
                            <th style={styles.th}>Nouveau client</th>
                            <th style={styles.th}>Ancienne offre</th>
                            <th style={styles.th}>Nouvelle offre</th>
                            <th style={styles.th}>Date déplacement</th>
                            <th style={styles.th}>Raison</th>
                        </tr>
                        </thead>
                        <tbody>
                        {historique.map(item => (
                            <tr key={item.numContrat} style={styles.tr}>
                                <td style={styles.tdCenter}>{formatContratNum(item.numContrat)}</td>
                                <td style={styles.td}>{new Date(item.dateActivation).toLocaleDateString('fr-FR')}</td>
                                <td style={styles.td}>{item.dateDesactivation ? new Date(item.dateDesactivation).toLocaleDateString('fr-FR') : '-'}</td>
                                <td style={styles.td}>{item.ancienClient}</td>
                                <td style={styles.td}>{item.nouveauClient || '-'}</td>
                                <td style={styles.td}>{item.offreNom}</td>
                                <td style={styles.td}>{item.nouvelleOffre || '-'}</td>
                                <td style={styles.td}>{item.dateDemande ? new Date(item.dateDemande).toLocaleDateString('fr-FR') : '-'}</td>
                                <td style={styles.td}>{item.raison || '-'}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '2rem',
        backgroundColor: '#ffffff',
        minHeight: '100vh',
        fontFamily: "'Inter', sans-serif",
    },
    title: {
        fontSize: '2rem',
        fontWeight: 700,
        color: '#000000',
        marginBottom: '2rem',
        borderBottom: '3px solid #FF8C00',
        paddingBottom: '0.5rem',
        letterSpacing: '-0.5px',
    },
    loading: { textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#666' },
    error: { padding: '1rem', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '8px', marginBottom: '1rem' },
    noData: { textAlign: 'center', padding: '3rem', backgroundColor: '#f5f5f5', borderRadius: '8px', color: '#666' },
    tableWrapper: { overflowX: 'auto', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' },
    table: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#ffffff', fontSize: '0.95rem' },
    th: {
        backgroundColor: '#f8f8f8',
        padding: '1rem',
        textAlign: 'left',
        fontWeight: 600,
        color: '#333',
        borderBottom: '2px solid #FF8C00',
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        fontSize: '0.9rem',
    },
    tr: { borderBottom: '1px solid #eee', transition: 'background 0.2s', ':hover': { backgroundColor: '#f9f9f9' } },
    td: { padding: '1rem', verticalAlign: 'middle', color: '#333' },
    tdCenter: { padding: '1rem', verticalAlign: 'middle', textAlign: 'center', fontWeight: 500 },
};

export default HistoriqueContrats;