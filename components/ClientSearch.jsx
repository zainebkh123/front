import React, { useState, useEffect, useRef } from 'react';
import api from '../service/api';
import { useNavigate } from 'react-router-dom';
import { useBreadcrumb } from '../context/BreadcrumbContext';

const ClientSearch = () => {
    const formRef = useRef(null);
    const [criteria, setCriteria] = useState({
        nom: '',
        prenom: '',
        email: '',
        numClient: '',
        adresse: '',
        nationalite: '',
        categorie: ''
    });
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([{ path: '/recherche-client', label: 'Recherche client' }]);
    }, [setBreadcrumb]);

    useEffect(() => {
        if (formRef.current) {
            const inputs = formRef.current.querySelectorAll("input");
            inputs.forEach(input => {
                input.value = "";
            });
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCriteria(prev => ({ ...prev, [name]: value }));
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        const params = {};
        Object.keys(criteria).forEach(key => {
            if (criteria[key] && criteria[key].trim() !== '') {
                params[key] = criteria[key].trim();
            }
        });

        if (Object.keys(params).length === 0) {
            setError('Veuillez saisir au moins un critère de recherche');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await api.get('/api/clients/search/multi', { params });
            setClients(response.data);
            if (response.data.length === 0) setError('Aucun client trouvé');
        } catch (err) {
            setError('Erreur lors de la recherche');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setCriteria({
            nom: '',
            prenom: '',
            email: '',
            numClient: '',
            adresse: '',
            nationalite: '',
            categorie: ''
        });
        setClients([]);
        setError('');
    };

    const handleViewContracts = (clientId) => {
        navigate(`/clients/${clientId}/contrats`);
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>Recherche Client</h1>
                <p style={styles.subtitle}>Remplissez un ou plusieurs champs pour trouver un client</p>
            </div>

            <form ref={formRef} onSubmit={handleSearch} style={styles.form} autoComplete="off">
                <input type="text" name="fakeUser" autoComplete="username" style={{ display: 'none' }} />
                <input type="password" name="fakePassword" autoComplete="new-password" style={{ display: 'none' }} />

                <div style={styles.grid}>
                    {Object.keys(criteria).map(key => (
                        <div style={styles.field} key={key}>
                            <label style={styles.label}>
                                {key.charAt(0).toUpperCase() + key.slice(1)}
                            </label>
                            {key === 'categorie' ? (
                                <select
                                    name={key}
                                    value={criteria[key]}
                                    onChange={handleChange}
                                    style={styles.select}
                                >
                                    <option value="">Toutes</option>
                                    <option value="CONVENTION">Convention</option>
                                    <option value="PRO">Pro</option>
                                    <option value="GRAND_PUBLIC">Grand public</option>
                                    <option value="ENTREPRISE">Entreprise</option>
                                </select>
                            ) : (
                                <input
                                    type={key === "email" ? "email" : "text"}
                                    name={key}
                                    value={criteria[key]}
                                    onChange={handleChange}
                                    style={styles.input}
                                    autoComplete="off"
                                />
                            )}
                        </div>
                    ))}
                </div>

                <div style={styles.buttons}>
                    <button type="submit" style={styles.searchButton} disabled={loading}>
                        {loading ? 'Recherche...' : 'Chercher'}
                    </button>
                    <button type="button" onClick={handleReset} style={styles.resetButton}>
                        Réinitialiser
                    </button>
                </div>
            </form>

            {error && <div style={styles.error}>{error}</div>}

            {clients.length > 0 && (
                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>Nom</th>
                            <th style={styles.th}>Prénom</th>
                            <th style={styles.th}>Numéro client</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Catégorie</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {clients.map(client => (
                            <tr key={client.id}>
                                <td style={styles.td}>{client.nom}</td>
                                <td style={styles.td}>{client.prenom}</td>
                                <td style={styles.td}>{client.numClient}</td>
                                <td style={styles.td}>{client.email}</td>
                                <td style={styles.td}>{client.categorie}</td>
                                <td style={styles.td}>
                                    <button
                                        onClick={() => handleViewContracts(client.id)}
                                        style={styles.actionButton}
                                    >
                                        Voir contrats
                                    </button>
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
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
        backgroundColor: '#ffffff',
        minHeight: '100vh',
    },
    header: { marginBottom: '2rem' },
    title: { fontSize: '2.2rem', fontWeight: 700, color: '#000000', marginBottom: '0.5rem', letterSpacing: '-0.5px' },
    subtitle: { fontSize: '1rem', color: '#666666', marginBottom: '1rem' },
    form: { marginBottom: '2rem' },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '1.5rem 2rem',
        marginBottom: '1.5rem',
    },
    field: { display: 'flex', flexDirection: 'column' },
    label: { marginBottom: '0.5rem', fontWeight: 600, color: '#333', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' },
    input: {
        padding: '0.85rem 1rem',
        fontSize: '1rem',
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        outline: 'none',
        backgroundColor: '#fafafa',
        color: '#000000', // corrigé
        width: '100%',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        ':focus': {
            borderColor: '#FF8C00',
            boxShadow: '0 0 0 3px rgba(255,140,0,0.2)',
            backgroundColor: '#ffffff',
        },
    },
    select: {
        padding: '0.85rem 1rem',
        fontSize: '1rem',
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        outline: 'none',
        backgroundColor: '#fafafa',
        color: '#000000',
        width: '100%',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        ':focus': {
            borderColor: '#FF8C00',
            boxShadow: '0 0 0 3px rgba(255,140,0,0.2)',
        },
    },
    buttons: { display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' },
    searchButton: {
        padding: '0.85rem 2rem',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '10px',
        fontSize: '1rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: '0 4px 10px rgba(255,140,0,0.3)',
        ':hover': {
            backgroundColor: '#e67e00',
            transform: 'translateY(-2px)',
            boxShadow: '0 6px 15px rgba(255,140,0,0.4)',
        },
        ':active': { transform: 'translateY(0)' },
    },
    resetButton: {
        padding: '0.85rem 2rem',
        backgroundColor: '#f0f0f0',
        color: '#333',
        border: 'none',
        borderRadius: '10px',
        fontSize: '1rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s',
        ':hover': {
            backgroundColor: '#e0e0e0',
        },
    },
    error: {
        padding: '1rem',
        backgroundColor: '#ffebee',
        color: '#c62828',
        borderRadius: '10px',
        marginBottom: '1rem',
        border: '1px solid #ef9a9a',
        fontWeight: 500,
    },
    tableContainer: { overflowX: 'auto', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' },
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
    actionButton: {
        padding: '0.5rem 1.2rem',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: 500,
        transition: 'all 0.2s',
        boxShadow: '0 2px 5px rgba(255,140,0,0.2)',
        ':hover': {
            backgroundColor: '#e67e00',
            transform: 'scale(1.02)',
        },
    },
};

export default ClientSearch;