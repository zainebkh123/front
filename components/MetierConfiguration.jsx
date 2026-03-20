import React, { useState, useEffect } from 'react';
import api from '../service/api';
import { useBreadcrumb } from '../context/BreadcrumbContext';

const MetierConfiguration = () => {
    const [offres, setOffres] = useState([]);
    const [selectedOffre, setSelectedOffre] = useState(null);
    const [offresCibles, setOffresCibles] = useState([]);
    const [formOffre, setFormOffre] = useState({
        idOffre: '',
        nom: '',
        typeOffre: '',
        prix: '',
        description: '',
        fraisDeplacement: '',
        dureeValiditeMois: '',
    });
    const [formCible, setFormCible] = useState({
        offreCibleId: '',
        frais: '',
        dureeValiditeMois: '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([
            { path: '/recherche-client', label: 'Recherche client' }, { path: '/configuration', label: 'Configuration' }
        ]);
    }, [setBreadcrumb]);


    useEffect(() => {
        fetchOffres();
    }, []);

    const fetchOffres = async () => {
        try {
            const res = await api.get('/api/offres');
            setOffres(res.data);
        } catch (err) {
            console.error('Erreur chargement offres', err);
            setMessage({ type: 'error', text: 'Erreur chargement des offres' });
        }
    };

    const handleOffreSelect = async (offre) => {
        setSelectedOffre(offre);
        setFormOffre({
            idOffre: offre.idOffre,
            nom: offre.nom,
            typeOffre: offre.typeOffre || '',
            prix: offre.prix || '',
            description: offre.description || '',
            fraisDeplacement: offre.fraisDeplacement || '',
            dureeValiditeMois: offre.dureeValiditeMois || '',
        });
        try {
            const res = await api.get(`/api/offres/${offre.idOffre}/cibles`);
            setOffresCibles(res.data);
        } catch (err) {
            console.error('Erreur chargement offres cibles', err);
            setOffresCibles([]);
        }
    };

    const handleOffreChange = (e) => {
        setFormOffre({ ...formOffre, [e.target.name]: e.target.value });
    };

    const handleCibleChange = (e) => {
        setFormCible({ ...formCible, [e.target.name]: e.target.value });
    };

    const saveOffre = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            if (selectedOffre) {
                await api.put(`/api/offres/${selectedOffre.idOffre}`, formOffre);
                setMessage({ type: 'success', text: 'Offre mise à jour avec succès' });
            } else {
                await api.post('/api/offres', formOffre);
                setMessage({ type: 'success', text: 'Offre créée avec succès' });
            }
            fetchOffres();
            setSelectedOffre(null);
            setFormOffre({
                idOffre: '',
                nom: '',
                typeOffre: '',
                prix: '',
                description: '',
                fraisDeplacement: '',
                dureeValiditeMois: '',
            });
            setOffresCibles([]);
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Erreur lors de la sauvegarde';
            setMessage({ type: 'error', text: errorMsg });
        } finally {
            setLoading(false);
        }
    };

    const addOffreCible = async () => {
        if (!selectedOffre || !formCible.offreCibleId) {
            setMessage({ type: 'error', text: 'Veuillez sélectionner une offre cible' });
            return;
        }
        setLoading(true);
        try {
            await api.post(`/api/offres/${selectedOffre.idOffre}/cibles`, null, {
                params: {
                    cibleId: formCible.offreCibleId,
                    frais: formCible.frais,
                    duree: formCible.dureeValiditeMois
                }
            });
            setMessage({ type: 'success', text: 'Offre cible ajoutée' });
            const res = await api.get(`/api/offres/${selectedOffre.idOffre}/cibles`);
            setOffresCibles(res.data);
            setFormCible({ offreCibleId: '', frais: '', dureeValiditeMois: '' });
        } catch (err) {
            setMessage({ type: 'error', text: 'Erreur ajout offre cible' });
        } finally {
            setLoading(false);
        }
    };

    const deleteOffreCible = async (id) => {
        if (!window.confirm('Supprimer cette offre cible ?')) return;
        try {
            await api.delete(`/api/offres/cibles/${id}`);
            setMessage({ type: 'success', text: 'Offre cible supprimée' });
            const res = await api.get(`/api/offres/${selectedOffre.idOffre}/cibles`);
            setOffresCibles(res.data);
        } catch (err) {
            setMessage({ type: 'error', text: 'Erreur suppression' });
        }
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Configuration des offres</h1>
            {message.text && (
                <div style={message.type === 'success' ? styles.success : styles.error}>
                    {message.text}
                </div>
            )}
            <div style={styles.splitView}>
                {/* Liste des offres */}
                <div style={styles.leftPanel}>
                    <h2 style={styles.subtitle}>Offres existantes</h2>
                    <ul style={styles.offreList}>
                        {offres.map(offre => (
                            <li
                                key={offre.idOffre}
                                onClick={() => handleOffreSelect(offre)}
                                style={{
                                    ...styles.offreItem,
                                    ...(selectedOffre?.idOffre === offre.idOffre ? styles.offreItemSelected : {})
                                }}
                            >
                                <strong>{offre.nom}</strong> ({offre.idOffre})
                            </li>
                        ))}
                    </ul>
                    <button
                        onClick={() => {
                            setSelectedOffre(null);
                            setFormOffre({ idOffre: '', nom: '', typeOffre: '', prix: '', description: '', fraisDeplacement: '', dureeValiditeMois: '' });
                            setOffresCibles([]);
                            setMessage({ type: '', text: '' });
                        }}
                        style={styles.newButton}
                    >
                        Nouvelle offre
                    </button>
                </div>

                {/* Panneau de détails */}
                <div style={styles.rightPanel}>
                    <h2 style={styles.subtitle}>
                        {selectedOffre ? `Modifier ${selectedOffre.nom}` : 'Nouvelle offre'}
                    </h2>
                    <form onSubmit={saveOffre} style={styles.form}>
                        <input
                            type="text"
                            name="idOffre"
                            placeholder="ID Offre (ex: MOB_A)"
                            value={formOffre.idOffre}
                            onChange={handleOffreChange}
                            style={styles.input}
                            required
                            disabled={!!selectedOffre}
                        />
                        <input
                            type="text"
                            name="nom"
                            placeholder="Nom"
                            value={formOffre.nom}
                            onChange={handleOffreChange}
                            style={styles.input}
                            required
                        />
                        <input
                            type="text"
                            name="typeOffre"
                            placeholder="Type (Mobile, Internet...)"
                            value={formOffre.typeOffre}
                            onChange={handleOffreChange}
                            style={styles.input}
                        />
                        <input
                            type="number"
                            name="prix"
                            placeholder="Prix"
                            value={formOffre.prix}
                            onChange={handleOffreChange}
                            style={styles.input}
                        />
                        <textarea
                            name="description"
                            placeholder="Description"
                            value={formOffre.description}
                            onChange={handleOffreChange}
                            style={styles.textarea}
                        />
                        <input
                            type="number"
                            name="fraisDeplacement"
                            placeholder="Frais de déplacement par défaut"
                            value={formOffre.fraisDeplacement}
                            onChange={handleOffreChange}
                            style={styles.input}
                        />
                        <input
                            type="number"
                            name="dureeValiditeMois"
                            placeholder="Durée de validité (mois)"
                            value={formOffre.dureeValiditeMois}
                            onChange={handleOffreChange}
                            style={styles.input}
                        />
                        <button type="submit" disabled={loading} style={styles.saveButton}>
                            {loading ? 'Sauvegarde...' : 'Sauvegarder l\'offre'}
                        </button>
                    </form>

                    {selectedOffre && (
                        <>
                            <h3 style={styles.subSectionTitle}>Offres cibles autorisées</h3>
                            <div style={styles.cibleForm}>
                                <select
                                    name="offreCibleId"
                                    value={formCible.offreCibleId}
                                    onChange={handleCibleChange}
                                    style={styles.select}
                                >
                                    <option value="">Choisir une offre cible</option>
                                    {offres.filter(o => o.idOffre !== selectedOffre.idOffre).map(o => (
                                        <option key={o.idOffre} value={o.idOffre}>{o.nom}</option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    name="frais"
                                    placeholder="Frais (DT)"
                                    value={formCible.frais}
                                    onChange={handleCibleChange}
                                    style={styles.smallInput}
                                />
                                <input
                                    type="number"
                                    name="dureeValiditeMois"
                                    placeholder="Durée (mois)"
                                    value={formCible.dureeValiditeMois}
                                    onChange={handleCibleChange}
                                    style={styles.smallInput}
                                />
                                <button onClick={addOffreCible} style={styles.addButton}>Ajouter</button>
                            </div>

                            {offresCibles.length > 0 ? (
                                <table style={styles.cibleTable}>
                                    <thead>
                                    <tr>
                                        <th style={styles.th}>Offre cible</th>
                                        <th style={styles.th}>Frais</th>
                                        <th style={styles.th}>Durée</th>
                                        <th style={styles.th}>Action</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {offresCibles.map(oc => (
                                        <tr key={oc.id}>
                                            <td style={styles.td}>{oc.offreCible.nom}</td>
                                            <td style={styles.td}>{oc.frais} DT</td>
                                            <td style={styles.td}>{oc.dureeValiditeMois} mois</td>
                                            <td style={styles.td}>
                                                <button onClick={() => deleteOffreCible(oc.id)} style={styles.deleteButton}>
                                                    Supprimer
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            ) : (
                                <p style={styles.noCibles}>Aucune offre cible configurée pour cette offre.</p>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { maxWidth: '1200px', margin: '0 auto', padding: '2rem', backgroundColor: '#ffffff', minHeight: '100vh' },
    title: { fontSize: '2rem', fontWeight: 600, color: '#000000', marginBottom: '2rem', borderBottom: '2px solid #FF8C00', paddingBottom: '0.5rem' },
    splitView: { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' },
    leftPanel: { borderRight: '1px solid #eee', paddingRight: '1rem' },
    rightPanel: { paddingLeft: '1rem' },
    subtitle: { fontSize: '1.5rem', marginBottom: '1rem', color: '#333' },
    subSectionTitle: { fontSize: '1.2rem', margin: '1.5rem 0 1rem', color: '#555' },
    offreList: { listStyle: 'none', padding: 0, margin: '0 0 1rem 0' },
    offreItem: { padding: '0.75rem 1rem', marginBottom: '0.5rem', backgroundColor: '#f9f9f9', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' },
    offreItemSelected: { backgroundColor: '#FF8C20', color: '#fff' },
    newButton: { padding: '0.75rem 1rem', backgroundColor: '#000000', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', width: '100%' },
    form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    input: { padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' },
    textarea: { padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', resize: 'vertical', fontSize: '1rem', fontFamily: 'inherit', minHeight: '100px' },
    saveButton: { padding: '0.75rem', backgroundColor: '#FF8C00', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '1rem' },
    cibleForm: { display: 'grid', gridTemplateColumns: '1fr 80px 80px auto', gap: '0.5rem', marginBottom: '1rem' },
    select: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '1rem' },
    smallInput: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px', width: '80px', fontSize: '1rem' },
    addButton: { padding: '0.5rem 1rem', backgroundColor: '#000000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    cibleTable: { width: '100%', borderCollapse: 'collapse', marginTop: '1rem' },
    th: { backgroundColor: '#f8f8f8', padding: '0.75rem', textAlign: 'left', fontWeight: 600, color: '#333', borderBottom: '2px solid #ddd' },
    td: { padding: '0.75rem', borderBottom: '1px solid #eee' },
    deleteButton: { padding: '0.3rem 0.8rem', backgroundColor: '#ff4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' },
    success: { padding: '1rem', backgroundColor: '#e6f7e6', color: '#2e7d32', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center', border: '1px solid #a5d6a7' },
    error: { padding: '1rem', backgroundColor: '#ffebee', color: '#c62828', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center', border: '1px solid #ef9a9a' },
    noCibles: { padding: '1rem', backgroundColor: '#f5f5f5', borderRadius: '8px', color: '#666', textAlign: 'center' },
};

export default MetierConfiguration;