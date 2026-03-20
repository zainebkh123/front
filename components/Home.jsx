import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBreadcrumb } from '../context/BreadcrumbContext';
import api from '../service/api';

const Home = () => {
    const { setBreadcrumb } = useBreadcrumb();
    const navigate = useNavigate();
    const [offres, setOffres] = useState([]);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [hoveredCard, setHoveredCard] = useState(null);

    useEffect(() => {
        setBreadcrumb([{ path: '/', label: 'Accueil' }]);
        fetchOffres();
    }, []);

    const fetchOffres = async () => {
        try {
            const response = await api.get('/api/offres');
            setOffres(response.data.slice(0, 5));
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (!offres.length) return;
        const interval = setInterval(() => {
            setCurrentSlide(prev =>
                prev === offres.length - 1 ? 0 : prev + 1
            );
        }, 4000);
        return () => clearInterval(interval);
    }, [offres]);

    return (
        <div style={styles.container}>

            {/* HERO */}
            <section style={styles.hero}>
                {offres.length > 0 && (
                    <div style={styles.carousel}>
                        <img
                            src={`/images/offre-${offres[currentSlide].idOffre}.jpg`}
                            alt=""
                            style={styles.carouselImage}
                        />

                        <div style={styles.overlay}>
                            <h2 style={styles.heroTitle}>
                                {offres[currentSlide].nom}
                            </h2>

                            <p style={styles.heroDesc}>
                                {offres[currentSlide].description}
                            </p>

                            <p style={styles.price}>
                                {offres[currentSlide].prix} DT
                            </p>

                            <button
                                onClick={() => navigate('/recherche-client')}
                                style={styles.ctaButton}
                            >
                                Découvrir
                            </button>
                        </div>
                    </div>
                )}
            </section>

            {/* OFFRES */}
            <section style={styles.section}>
                <h2 style={styles.sectionTitle}>Offres populaires</h2>

                <div style={styles.grid}>
                    {offres.map((offre, index) => (
                        <div
                            key={offre.idOffre}
                            style={{
                                ...styles.card,
                                ...(hoveredCard === index && styles.cardHover)
                            }}
                            onMouseEnter={() => setHoveredCard(index)}
                            onMouseLeave={() => setHoveredCard(null)}
                        >
                            <img
                                src={`/images/offre-${offre.idOffre}.jpg`}
                                alt=""
                                style={styles.cardImage}
                            />

                            <div style={styles.cardContent}>
                                <h3>{offre.nom}</h3>

                                <p style={styles.cardDesc}>
                                    {offre.description.substring(0, 70)}...
                                </p>

                                <p style={styles.cardPrice}>
                                    {offre.prix} DT/mois
                                </p>

                                <button
                                    onClick={() => navigate('/recherche-client')}
                                    style={styles.cardButton}
                                >
                                    En savoir plus
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* STATS */}
            <section style={styles.statsSection}>
                <div style={styles.statItem}>
                    <h3>10K+</h3>
                    <p>Clients satisfaits</p>
                </div>

                <div style={styles.statItem}>
                    <h3>15 ans</h3>
                    <p>Expérience</p>
                </div>

                <div style={styles.statItem}>
                    <h3>24/7</h3>
                    <p>Support</p>
                </div>
            </section>

        </div>
    );
};

const styles = {
    container: {
        maxWidth: '1200px',
        margin: 'auto',
        padding: '20px',
        fontFamily: 'Arial, sans-serif',
    },

    hero: {
        marginBottom: '40px',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    },

    carousel: {
        position: 'relative',
        height: '400px',
    },

    carouselImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },

    overlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '30px',
        background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
        color: '#fff',
    },

    heroTitle: {
        fontSize: '28px',
        fontWeight: 'bold',
    },

    heroDesc: {
        marginTop: '10px',
        maxWidth: '500px',
    },

    price: {
        color: '#FF8C00',
        fontSize: '20px',
        fontWeight: 'bold',
        marginTop: '10px',
    },

    ctaButton: {
        marginTop: '15px',
        padding: '10px 25px',
        backgroundColor: '#FF8C00',
        border: 'none',
        borderRadius: '25px',
        cursor: 'pointer',
        fontWeight: 'bold',
    },

    section: {
        marginBottom: '40px',
    },

    sectionTitle: {
        fontSize: '24px',
        marginBottom: '20px',
        borderLeft: '5px solid #FF8C00',
        paddingLeft: '10px',
    },

    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px',
    },

    card: {
        backgroundColor: '#fff',
        borderRadius: '15px',
        overflow: 'hidden',
        boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
        transition: 'all 0.3s',
    },

    cardHover: {
        transform: 'translateY(-8px)',
        boxShadow: '0 15px 30px rgba(0,0,0,0.2)',
    },

    cardImage: {
        width: '100%',
        height: '200px',
        objectFit: 'cover',
    },

    cardContent: {
        padding: '15px',
    },

    cardDesc: {
        color: '#555',
        margin: '10px 0',
    },

    cardPrice: {
        color: '#FF8C00',
        fontWeight: 'bold',
    },

    cardButton: {
        marginTop: '10px',
        padding: '8px 15px',
        border: '1px solid #FF8C00',
        background: 'transparent',
        borderRadius: '20px',
        cursor: 'pointer',
    },

    statsSection: {
        display: 'flex',
        justifyContent: 'space-around',
        padding: '30px',
        backgroundColor: '#f5f5f5',
        borderRadius: '20px',
    },

    statItem: {
        textAlign: 'center',
    },
};

export default Home;