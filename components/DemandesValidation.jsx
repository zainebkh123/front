import React, { useEffect, useState } from 'react';
import api from '../service/api';
import { useBreadcrumb } from '../context/BreadcrumbContext';

const DemandesValidation = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionMessage, setActionMessage] = useState({ type: '', text: '' });
    const { setBreadcrumb } = useBreadcrumb();

    const formatContratNum = (num) => `CONT${String(num).padStart(5, '0')}`;

    useEffect(() => {
        setBreadcrumb([
            { path: '/recherche-client', label: 'Recherche client' },
            { path: '/validations', label: 'Validations' }
        ]);
    }, [setBreadcrumb]);

    useEffect(() => {
        fetchDemandes();
    }, []);

    const fetchDemandes = async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/deplacements/en-cours');
            setDemandes(response.data);
        } catch (err) {
            setError('Erreur lors du chargement des demandes');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleValider = async (id) => {
        try {
            await api.put(`/api/deplacements/${id}/valider`);
            setActionMessage({ type: 'success', text: 'Demande validée avec succès' });
            fetchDemandes();
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Erreur lors de la validation' });
        }
    };

    const handleRefuser = async (id) => {
        try {
            await api.put(`/api/deplacements/${id}/refuser`);
            setActionMessage({ type: 'success', text: 'Demande refusée' });
            fetchDemandes();
        } catch (err) {
            setActionMessage({ type: 'error', text: 'Erreur lors du refus' });
        }
    };

    if (loading) return <div style={styles.loading}>Chargement...</div>;
    if (error) return <div style={styles.error}>{error}</div>;

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Validation des demandes de déplacement</h1>
            {actionMessage.text && (
                <div style={actionMessage.type === 'success' ? styles.success : styles.error}>
                    {actionMessage.text}
                </div>
            )}
            {demandes.length === 0 ? (
                <div style={styles.noData}>
                    <p>Aucune demande en cours</p>
                </div>
            ) : (
                <div style={styles.tableWrapper}>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>Contrat</th>
                            <th style={styles.th}>Client actuel</th>
                            <th style={styles.th}>Nouveau client</th>
                            <th style={styles.th}>Nouvelle offre</th>
                            <th style={styles.th}>Date demande</th>
                            <th style={styles.th}>Date activation</th>
                            <th style={styles.th}>Raison</th>
                            <th style={styles.th}>Frais</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {demandes.map(d => (
                            <tr key={d.idDeplacement} style={styles.tr}>
                                <td style={styles.td}>{formatContratNum(d.contrat?.numContrat)}</td>
                                <td style={styles.td}>{d.contrat?.client?.prenom} {d.contrat?.client?.nom}</td>
                                <td style={styles.td}>
                                    {d.nouveauClient ? `${d.nouveauClient.prenom} ${d.nouveauClient.nom}` : <span style={styles.emptyValue}>—</span>}
                                </td>
                                <td style={styles.td}>
                                    {d.nouvelleOffre ? d.nouvelleOffre.nom : <span style={styles.emptyValue}>—</span>}
                                </td>
                                <td style={styles.td}>{new Date(d.dateDemande).toLocaleDateString('fr-FR')}</td>
                                <td style={styles.td}>
                                    {d.dateActivation ? new Date(d.dateActivation).toLocaleDateString('fr-FR') : <span style={styles.emptyValue}>—</span>}
                                </td>
                                <td style={styles.td}>{d.raison?.libelle || <span style={styles.emptyValue}>—</span>}</td>
                                <td style={styles.tdCenter}>{d.frais} DT</td>
                                <td style={styles.td}>
                                    <div style={styles.actionButtons}>
                                        <button
                                            onClick={() => handleValider(d.idDeplacement)}
                                            style={{...styles.button, ...styles.buttonValider}}
                                        >
                                            ✓ Valider
                                        </button>
                                        <button
                                            onClick={() => handleRefuser(d.idDeplacement)}
                                            style={{...styles.button, ...styles.buttonRefuser}}
                                        >
                                            ✗ Refuser
                                        </button>
                                    </div>
                                </td>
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
    error: { padding: '1rem', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #ef9a9a' },
    success: { padding: '1rem', backgroundColor: '#e8f5e9', color: '#2e7d32', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #a5d6a7' },
    noData: { textAlign: 'center', padding: '3rem', backgroundColor: '#f5f5f5', borderRadius: '8px', color: '#666', fontSize: '1.1rem' },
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
    tdCenter: { padding: '1rem', verticalAlign: 'middle', textAlign: 'center', fontWeight: 600 },
    emptyValue: { color: '#999', fontStyle: 'italic' },
    actionButtons: { display: 'flex', gap: '0.5rem', justifyContent: 'center' },
    button: {
        padding: '0.5rem 1rem',
        border: 'none',
        borderRadius: '6px',
        fontSize: '0.9rem',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'all 0.2s',
        whiteSpace: 'nowrap',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
        ':hover': { transform: 'translateY(-1px)', boxShadow: '0 4px 8px rgba(0,0,0,0.15)' },
    },
    buttonValider: { backgroundColor: '#4caf50', color: '#ffffff' },
    buttonRefuser: { backgroundColor: '#f44336', color: '#ffffff' },
};

export default DemandesValidation;