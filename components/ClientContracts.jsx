import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelectedContrat } from '../context/SelectedContratContext';
import { useVisitedContracts } from '../context/VisitedContractsContext';
import { useBreadcrumb } from '../context/BreadcrumbContext';
import api from '../service/api';

const ClientContracts = () => {
    const { clientId } = useParams();
    const navigate = useNavigate();
    const { setSelectedContratId } = useSelectedContrat();
    const { setVisitedContracts } = useVisitedContracts();
    const [contrats, setContrats] = useState([]);
    const [clientInfo, setClientInfo] = useState(null);
    const [selectedContrat, setSelectedContrat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectionMode, setSelectionMode] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 5;
    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([
            { path: '/recherche-client', label: 'Recherche client' },
            { path: null, label: 'Contrats' }
        ]);
    }, [setBreadcrumb]);

    const formatContratNum = (num) => {
        return `CONT${String(num).padStart(5, '0')}`;
    };

    useEffect(() => {
        setVisitedContracts(true);
    }, [setVisitedContracts]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [clientRes, contratsRes] = await Promise.all([
                    api.get(`/api/clients/${clientId}`),
                    api.get(`/api/contrats/client/${clientId}`)
                ]);
                setClientInfo(clientRes.data);
                setContrats(contratsRes.data);
            } catch (err) {
                setError('Erreur lors du chargement des données');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [clientId]);

    const handleRadioChange = (contratId) => {
        setSelectedContratId(contratId);
        setSelectionMode(false);
    };

    // Pagination
    const indexOfLastRow = currentPage * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentContrats = contrats.slice(indexOfFirstRow, indexOfLastRow);
    const totalPages = Math.ceil(contrats.length / rowsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) return <div style={styles.loading}>Chargement...</div>;
    if (error) return <div style={styles.error}>{error}</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={() => navigate('/recherche-client')} style={styles.backButton}>
                    ← Retour à la recherche
                </button>
                <h1 style={styles.title}>
                    Contrats de {clientInfo?.prenom} {clientInfo?.nom}
                </h1>
                <div style={styles.clientDetails}>
                    <p><strong>N° client :</strong> {clientInfo?.numClient}</p>
                    <p><strong>Email :</strong> {clientInfo?.email}</p>
                    <p><strong>Adresse :</strong> {clientInfo?.adresse || 'Non renseignée'}</p>
                    <p><strong>Nationalité :</strong> {clientInfo?.nationalite || 'Non renseignée'}</p>
                    <p><strong>Catégorie :</strong> {clientInfo?.categorie || 'Non renseignée'}</p>
                </div>
            </div>

            <div style={styles.selectionHeader}>
                <button onClick={() => setSelectionMode(!selectionMode)} style={styles.selectToggleButton}>
                    {selectionMode ? 'Annuler' : 'Sélectionner un contrat'}
                </button>
                {selectionMode && (
                    <span style={styles.infoText}>
                        {/* message optionnel */}
                    </span>
                )}
            </div>

            <div style={styles.tableContainer}>
                <table style={styles.table}>
                    <thead>
                    <tr>
                        {selectionMode && <th style={styles.th}>Sélection</th>}
                        <th style={styles.th}>N° Contrat</th>
                        <th style={styles.th}>Date activation</th>
                        <th style={styles.th}>Statut</th>
                        <th style={styles.th}>Offre</th>
                        <th style={styles.th}>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {currentContrats.map(contrat => (
                        <tr key={contrat.numContrat} style={styles.tr}>
                            {selectionMode && (
                                <td style={styles.td}>
                                    <input
                                        type="radio"
                                        name="contratSelection"
                                        value={contrat.numContrat}
                                        onChange={() => handleRadioChange(contrat.numContrat)}
                                        style={styles.radio}
                                    />
                                </td>
                            )}
                            <td style={styles.td}>{formatContratNum(contrat.numContrat)}</td>
                            <td style={styles.td}>{new Date(contrat.dateActivation).toLocaleDateString('fr-FR')}</td>
                            <td style={styles.td}>
                                    <span style={{
                                        ...styles.badge,
                                        ...(contrat.statut === 'ACTIF' ? styles.badgeActif :
                                            contrat.statut === 'EN_ATTENTE' ? styles.badgeEnAttente :
                                                contrat.statut === 'SUSPENDU' ? styles.badgeSuspendu : styles.badgeInactif)
                                    }}>
                                        {contrat.statut}
                                    </span>
                            </td>
                            <td style={styles.td}>{contrat.offreNom}</td>
                            <td style={styles.td}>
                                <button
                                    onClick={() => setSelectedContrat(contrat)}
                                    style={styles.detailButton}
                                >
                                    Détails
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {contrats.length > rowsPerPage && (
                <div style={styles.pagination}>
                    <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        style={styles.pageButton}
                    >
                        Précédent
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => paginate(i + 1)}
                            style={{
                                ...styles.pageButton,
                                ...(currentPage === i + 1 ? styles.activePage : {})
                            }}
                        >
                            {i + 1}
                        </button>
                    ))}
                    <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        style={styles.pageButton}
                    >
                        Suivant
                    </button>
                </div>
            )}

            {selectedContrat && (
                <div style={styles.modalOverlay} onClick={() => setSelectedContrat(null)}>
                    <div style={styles.modal} onClick={e => e.stopPropagation()}>
                        <h2 style={styles.modalTitle}>Détails du contrat</h2>
                        <div style={styles.modalContent}>
                            <p><strong>Numéro :</strong> {formatContratNum(selectedContrat.numContrat)}</p>
                            <p><strong>Date activation :</strong> {new Date(selectedContrat.dateActivation).toLocaleDateString('fr-FR')}</p>
                            <p><strong>Date désactivation :</strong> {selectedContrat.dateDesactivation ? new Date(selectedContrat.dateDesactivation).toLocaleDateString('fr-FR') : '-'}</p>
                            <p><strong>Statut :</strong> {selectedContrat.statut}</p>
                            <p><strong>Offre :</strong> {selectedContrat.offreNom}</p>
                            <p><strong>Client :</strong> {clientInfo?.prenom} {clientInfo?.nom}</p>
                        </div>
                        <button onClick={() => setSelectedContrat(null)} style={styles.modalClose}>
                            Fermer
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        width: '100%',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '1rem',
        backgroundColor: '#ffffff',
        minHeight: '100vh',
    },
    header: {
        marginBottom: '1.5rem',
        position: 'relative',
    },
    backButton: {
        backgroundColor: 'transparent',
        color: '#FF8C00',
        border: '1px solid #FF8C00',
        padding: '0.5rem 1rem',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        marginBottom: '0.5rem',
        transition: 'all 0.2s',
        fontWeight: 500,
        ':hover': { backgroundColor: '#FF8C00', color: '#000000' },
    },
    title: {
        fontSize: '1.8rem',
        fontWeight: 700,
        color: '#000000',
        marginBottom: '0.5rem',
        letterSpacing: '-0.5px',
    },
    clientDetails: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '0.5rem',
        backgroundColor: '#f8f9fa',
        padding: '1rem',
        borderRadius: '8px',
        marginTop: '0.5rem',
        marginBottom: '1rem',
        fontSize: '0.95rem',
    },
    loading: { textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#666' },
    error: { padding: '1rem', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '8px', margin: '1rem 0' },
    selectionHeader: { marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' },
    selectToggleButton: {
        padding: '0.5rem 1rem',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.95rem',
        fontWeight: 600,
        transition: 'all 0.2s',
        boxShadow: '0 2px 5px rgba(255,140,0,0.2)',
        ':hover': { backgroundColor: '#e67e00', transform: 'translateY(-1px)' },
    },
    infoText: {
        fontSize: '0.9rem',
        color: '#666',
        fontStyle: 'italic',
    },
    tableContainer: {
        overflowX: 'auto',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        overflow: 'hidden',
    },
    th: {
        backgroundColor: '#f8f8f8',
        padding: '1rem',
        textAlign: 'left',
        fontWeight: 600,
        color: '#333',
        borderBottom: '2px solid #FF8C00',
        fontSize: '0.9rem',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    },
    td: { padding: '1rem', borderBottom: '1px solid #eee', color: '#333' },
    tr: { transition: 'background 0.2s', ':hover': { backgroundColor: '#f9f9f9' } },
    badge: { padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, display: 'inline-block' },
    badgeActif: { backgroundColor: '#e6f7e6', color: '#2e7d32' },
    badgeEnAttente: { backgroundColor: '#fff3e0', color: '#ef6c00' },
    badgeSuspendu: { backgroundColor: '#ffebee', color: '#c62828' },
    badgeInactif: { backgroundColor: '#f5f5f5', color: '#9e9e9e' },
    detailButton: {
        padding: '0.5rem 1rem',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: 500,
        transition: 'all 0.2s',
        boxShadow: '0 2px 5px rgba(255,140,0,0.2)',
        ':hover': { backgroundColor: '#e67e00' },
    },
    radio: { width: '16px', height: '16px', cursor: 'pointer', accentColor: '#FF8C00' },
    nonDeplaceable: {
        display: 'inline-block',
        width: '16px',
        textAlign: 'center',
        fontSize: '1.2rem',
        color: '#999',
        cursor: 'not-allowed',
    },
    pagination: {
        display: 'flex',
        justifyContent: 'center',
        marginTop: '1.5rem',
        gap: '0.5rem',
    },
    pageButton: {
        padding: '0.5rem 1rem',
        border: '1px solid #ddd',
        backgroundColor: '#fff',
        color: '#333',
        cursor: 'pointer',
        borderRadius: '6px',
        transition: 'all 0.2s',
        ':hover': { backgroundColor: '#f0f0f0' },
    },
    activePage: {
        backgroundColor: '#FF8C00',
        color: '#000000',
        borderColor: '#FF8C00',
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backdropFilter: 'blur(3px)',
        zIndex: 1000,
    },
    modal: {
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        padding: '2rem',
        maxWidth: '500px',
        width: '90%',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        animation: 'fadeIn 0.3s',
    },
    modalTitle: { fontSize: '1.5rem', marginBottom: '1.5rem', color: '#000000', fontWeight: 600 },
    modalContent: { marginBottom: '2rem', lineHeight: '1.8', color: '#333' },
    modalClose: {
        padding: '0.75rem 2rem',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '8px',
        cursor: 'pointer',
        width: '100%',
        fontSize: '1rem',
        fontWeight: 600,
        transition: 'all 0.2s',
        ':hover': { backgroundColor: '#e67e00' },
    },
};

export default ClientContracts;