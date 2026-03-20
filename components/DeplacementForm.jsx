import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelectedContrat } from '../context/SelectedContratContext';
import { useBreadcrumb } from '../context/BreadcrumbContext';
import api from '../service/api';

const DeplacementForm = () => {
    const { selectedContratId, setSelectedContratId } = useSelectedContrat();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        contratId: selectedContratId || '',
        nouveauClientId: '',
        nouvelleOffreId: '',
        dateActivation: '',
        raisonId: '',
    });
    const [contratInfo, setContratInfo] = useState(null);
    const [isDeplaceable, setIsDeplaceable] = useState(true);
    const [offresCibles, setOffresCibles] = useState([]);
    const [marches, setMarches] = useState([]);
    const [selectedMarche, setSelectedMarche] = useState('');
    const [offresFiltrees, setOffresFiltrees] = useState([]);
    const [raisons, setRaisons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [newClientNum, setNewClientNum] = useState('');
    const [foundClient, setFoundClient] = useState(null);
    const [offresLoading, setOffresLoading] = useState(false);
    const [offresError, setOffresError] = useState('');

    const formatContratNum = (num) => `CONT${String(num).padStart(5, '0')}`;

    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([
            { path: '/recherche-client', label: 'Recherche client' },
            { path: '/deplacement', label: 'Déplacement contrat' }
        ]);
    }, [setBreadcrumb]);

    // Synchronisation avec selectedContratId
    useEffect(() => {
        if (selectedContratId) {
            setFormData(prev => ({ ...prev, contratId: selectedContratId }));
            fetchContratInfo(selectedContratId);
        } else {
            setContratInfo(null);
            setIsDeplaceable(true);
        }
    }, [selectedContratId]);

    const fetchContratInfo = async (id) => {
        try {
            const res = await api.get(`/api/contrats/${id}`);
            setContratInfo(res.data);
            const deplaceable = (res.data.statut === 'ACTIF' || res.data.statut === 'EN_ATTENTE');
            setIsDeplaceable(deplaceable);
        } catch (err) {
            console.error(err);
            setContratInfo(null);
            setIsDeplaceable(false);
            setMessage({ type: 'error', text: 'Erreur lors du chargement du contrat.' });
        }
    };

    useEffect(() => {
        const fetchRaisons = async () => {
            try {
                const response = await api.get('/api/raisons');
                setRaisons(response.data);
            } catch (err) {
                console.error('Erreur chargement raisons', err);
            }
        };
        fetchRaisons();
    }, []);

    useEffect(() => {
        if (formData.contratId && contratInfo && isDeplaceable) {
            fetchOffresCibles(formData.contratId);
        } else {
            setOffresCibles([]);
            setMarches([]);
            setSelectedMarche('');
            setOffresFiltrees([]);
        }
    }, [formData.contratId, contratInfo, isDeplaceable]);

    const fetchOffresCibles = async (contratId) => {
        setOffresLoading(true);
        setOffresError('');
        try {
            const contratRes = await api.get(`/api/contrats/${contratId}`);
            const offreSourceId = contratRes.data.offreId;
            const ciblesRes = await api.get(`/api/offres/${offreSourceId}/cibles`);
            setOffresCibles(ciblesRes.data);
            const marchesSet = new Set();
            ciblesRes.data.forEach(oc => {
                if (oc.offreCible?.marche?.nom) {
                    marchesSet.add(oc.offreCible.marche.nom);
                }
            });
            setMarches(Array.from(marchesSet));
        } catch (err) {
            console.error('Erreur chargement offres cibles', err);
            setOffresError('Impossible de charger les offres cibles. Vérifiez le contrat.');
            setOffresCibles([]);
            setMarches([]);
        } finally {
            setOffresLoading(false);
        }
    };

    useEffect(() => {
        if (selectedMarche && isDeplaceable) {
            const filtered = offresCibles.filter(oc => oc.offreCible?.marche?.nom === selectedMarche);
            setOffresFiltrees(filtered);
            if (formData.nouvelleOffreId && !filtered.some(oc => oc.offreCible.idOffre === formData.nouvelleOffreId)) {
                setFormData(prev => ({ ...prev, nouvelleOffreId: '' }));
            }
        } else {
            setOffresFiltrees([]);
        }
    }, [selectedMarche, offresCibles, formData.nouvelleOffreId, isDeplaceable]);

    const handleChange = (e) => {
        if (!isDeplaceable) return;
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const searchClientByNum = async () => {
        if (!isDeplaceable) return;
        if (!newClientNum.trim()) {
            setMessage({ type: 'error', text: 'Veuillez saisir un numéro client' });
            return;
        }
        const regex = /^\d{8}$/;
        if (!regex.test(newClientNum.trim())) {
            setMessage({ type: 'error', text: 'Le CIN doit être composé de 8 chiffres' });
            return;
        }
        setMessage({ type: '', text: '' });
        try {
            const response = await api.get('/api/clients/search/multi', { params: { numClient: newClientNum } });
            if (response.data.length === 1) {
                const client = response.data[0];
                setFoundClient(client);
                setFormData({ ...formData, nouveauClientId: client.id });
                // Pas de message de succès ici (seul le clientFound s'affichera)
            } else if (response.data.length === 0) {
                setFoundClient(null);
                setMessage({ type: 'error', text: 'Aucun client trouvé avec ce numéro' });
            } else {
                setFoundClient(null);
                setMessage({ type: 'error', text: 'Plusieurs clients trouvés, veuillez préciser' });
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Erreur lors de la recherche' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isDeplaceable) return;
        if (!formData.nouveauClientId) {
            setMessage({ type: 'error', text: 'Vous devez rechercher et sélectionner un client' });
            return;
        }
        if (!formData.raisonId) {
            setMessage({ type: 'error', text: 'Veuillez choisir une raison' });
            return;
        }
        setLoading(true);
        setMessage({ type: '', text: '' });

        const payload = {
            contratId: formData.contratId,
            nouveauClientId: formData.nouveauClientId,
            nouvelleOffreId: formData.nouvelleOffreId || null,
            dateActivation: formData.dateActivation || null,
            raisonId: formData.raisonId,
        };

        try {
            await api.post('/api/deplacements', payload);
            setMessage({ type: 'success', text: 'Demande de déplacement créée avec succès' });
            setSelectedContratId(null);
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Erreur lors de la création' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Demande de déplacement de contrat</h1>
            <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.formGroup}>
                    <label style={styles.label}>Contrat à déplacer</label>
                    {contratInfo ? (
                        <div style={styles.contratDisplay}>
                            {formatContratNum(contratInfo.numContrat)}
                        </div>
                    ) : (
                        <div style={styles.contratDisplay}>Aucun contrat sélectionné</div>
                    )}
                </div>

                {!isDeplaceable && contratInfo && (
                    <div style={styles.error}>
                        ⚠️ Ce contrat a le statut "{contratInfo.statut}" et ne peut pas être déplacé.
                        Tous les champs sont désactivés.
                    </div>
                )}

                <div style={styles.formGroup}>
                    <label style={styles.label}>
                        Numéro client (CIN) <span style={styles.required}>*</span>
                    </label>
                    <div style={styles.searchRow}>
                        <input
                            type="text"
                            value={newClientNum}
                            onChange={(e) => setNewClientNum(e.target.value)}
                            placeholder="8 chiffres"
                            style={{...styles.input, flex: 1}}
                            disabled={!isDeplaceable}
                        />
                        <button
                            type="button"
                            onClick={searchClientByNum}
                            style={styles.searchButton}
                            disabled={!isDeplaceable}
                        >
                            Rechercher
                        </button>
                    </div>
                    {foundClient && (
                        <div style={styles.clientFound}>
                            Client trouvé : {foundClient.prenom} {foundClient.nom} (ID: {foundClient.id})
                        </div>
                    )}
                </div>

                {offresError && <div style={styles.error}>{offresError}</div>}

                <div style={styles.formGroup}>
                    <label style={styles.label}>Marché de la nouvelle offre</label>
                    <select
                        value={selectedMarche}
                        onChange={(e) => setSelectedMarche(e.target.value)}
                        style={styles.select}
                        disabled={!isDeplaceable || marches.length === 0 || offresLoading}
                    >
                        <option value="">
                            {marches.length === 0
                                ? (offresLoading ? 'Chargement...' : 'Aucun marché disponible')
                                : '-- Choisir un marché --'}
                        </option>
                        {marches.map(marche => (
                            <option key={marche} value={marche}>{marche}</option>
                        ))}
                    </select>
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>Nouvelle offre</label>
                    <select
                        name="nouvelleOffreId"
                        value={formData.nouvelleOffreId}
                        onChange={handleChange}
                        style={styles.select}
                        disabled={!isDeplaceable || !selectedMarche || offresFiltrees.length === 0 || offresLoading}
                    >
                        <option value="">
                            {!selectedMarche
                                ? 'Sélectionnez d\'abord un marché'
                                : (offresFiltrees.length === 0
                                    ? (offresLoading ? 'Chargement...' : 'Aucune offre disponible')
                                    : '-- Choisir une offre --')}
                        </option>
                        {offresFiltrees.map(oc => (
                            <option key={oc.id} value={oc.offreCible.idOffre}>
                                {oc.offreCible.nom} (frais: {oc.frais} DT, validité: {oc.dureeValiditeMois} mois)
                            </option>
                        ))}
                    </select>
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>Date d'activation souhaitée</label>
                    <input
                        type="date"
                        name="dateActivation"
                        value={formData.dateActivation}
                        onChange={handleChange}
                        style={styles.input}
                        disabled={!isDeplaceable}
                    />
                </div>

                <div style={styles.formGroup}>
                    <label style={styles.label}>
                        Raison de la demande <span style={styles.required}>*</span>
                    </label>
                    <select
                        name="raisonId"
                        value={formData.raisonId}
                        onChange={handleChange}
                        style={styles.select}
                        required
                        disabled={!isDeplaceable}
                    >
                        <option value="">-- Choisir une raison --</option>
                        {raisons.map(r => (
                            <option key={r.id} value={r.id}>{r.libelle}</option>
                        ))}
                    </select>
                </div>

                {/* Affichage du message (succès ou erreur) juste avant les boutons */}
                {message.text && (
                    <div style={message.type === 'success' ? styles.success : styles.error}>
                        {message.text}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || offresLoading || !isDeplaceable}
                    style={{
                        ...styles.submitButton,
                        opacity: !isDeplaceable ? 0.5 : 1,
                        cursor: !isDeplaceable ? 'not-allowed' : 'pointer',
                    }}
                >
                    {loading ? 'Envoi en cours...' : 'Créer la demande'}
                </button>

                {message.type === 'success' && (
                    <button
                        type="button"
                        onClick={() => navigate('/recherche-client')}
                        style={styles.backToSearchButton}
                    >
                        ← Retour à la recherche
                    </button>
                )}
            </form>
        </div>
    );
};

const styles = {
    container: { maxWidth: '600px', margin: '0 auto', padding: '2rem', backgroundColor: '#ffffff', minHeight: '100vh' },
    title: { fontSize: '2rem', fontWeight: 700, color: '#000000', marginBottom: '2rem', borderBottom: '3px solid #FF8C00', paddingBottom: '0.5rem' },
    form: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
    formGroup: { display: 'flex', flexDirection: 'column' },
    label: { marginBottom: '0.5rem', fontWeight: 600, color: '#333', fontSize: '0.95rem' },
    required: { color: '#FF8C00', marginLeft: '2px' },
    input: {
        padding: '0.85rem 1rem',
        fontSize: '1rem',
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        outline: 'none',
        backgroundColor: '#fafafa',
        color: '#000000',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        ':focus': { borderColor: '#FF8C00', boxShadow: '0 0 0 3px rgba(255,140,0,0.2)', backgroundColor: '#ffffff' },
        ':disabled': { backgroundColor: '#f0f0f0', color: '#999', cursor: 'not-allowed' },
    },
    select: {
        padding: '0.85rem 1rem',
        fontSize: '1rem',
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        outline: 'none',
        backgroundColor: '#fafafa',
        color: '#000000',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        ':focus': { borderColor: '#FF8C00', boxShadow: '0 0 0 3px rgba(255,140,0,0.2)' },
        ':disabled': { backgroundColor: '#f0f0f0', color: '#999', cursor: 'not-allowed' },
    },
    searchRow: { display: 'flex', gap: '0.5rem' },
    searchButton: {
        padding: '0.85rem 1.5rem',
        backgroundColor: '#000000',
        color: '#ffffff',
        border: 'none',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: 600,
        transition: 'all 0.2s',
        boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
        ':hover': { backgroundColor: '#333333', transform: 'translateY(-1px)' },
        ':disabled': { backgroundColor: '#999', cursor: 'not-allowed', transform: 'none', boxShadow: 'none' },
    },
    clientFound: { marginTop: '0.5rem', padding: '0.75rem', backgroundColor: '#e8f5e9', borderRadius: '8px', color: '#2e7d32', border: '1px solid #a5d6a7' },
    contratDisplay: {
        padding: '0.85rem 1rem',
        fontSize: '1rem',
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        backgroundColor: '#f0f0f0',
        color: '#333',
        fontWeight: 500,
    },
    submitButton: {
        padding: '1rem',
        backgroundColor: '#FF8C00',
        color: '#000000',
        border: 'none',
        borderRadius: '10px',
        fontSize: '1.1rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s',
        boxShadow: '0 4px 15px rgba(255,140,0,0.3)',
        ':hover': { backgroundColor: '#e67e00', transform: 'translateY(-2px)', boxShadow: '0 6px 20px rgba(255,140,0,0.4)' },
        ':active': { transform: 'translateY(0)' },
        ':disabled': { backgroundColor: '#ccc', color: '#666', transform: 'none', boxShadow: 'none' },
    },
    backToSearchButton: {
        padding: '0.75rem 2rem',
        backgroundColor: 'transparent',
        color: '#FF8C00',
        border: '1px solid #FF8C00',
        borderRadius: '10px',
        fontSize: '1rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s',
        width: '100%',
        marginTop: '0.5rem',
        ':hover': {
            backgroundColor: '#FF8C00',
            color: '#000000',
        },
    },
    success: { padding: '1rem', backgroundColor: '#e8f5e9', color: '#2e7d32', borderRadius: '8px', textAlign: 'center', border: '1px solid #a5d6a7' },
    error: { padding: '1rem', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '8px', textAlign: 'center', border: '1px solid #ef9a9a' },
};

export default DeplacementForm;