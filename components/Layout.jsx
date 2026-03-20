import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useVisitedContracts } from '../context/VisitedContractsContext';
import { useBreadcrumb } from '../context/BreadcrumbContext';
import { Breadcrumb, Row, Col } from '@themesberg/react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faExchangeAlt, faCheckCircle, faCog, faHistory, faSignOutAlt, faHome } from '@fortawesome/free-solid-svg-icons';

const Layout = () => {
    const { user, logout } = useAuth();
    const { visitedContracts } = useVisitedContracts();
    const { items } = useBreadcrumb();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div style={styles.container}>
            <aside style={styles.sidebar}>
                <div style={styles.logo}>
                    <span style={styles.logoText}>OPÉRATEUR</span>
                    <span style={styles.logoHighlight}>TELECOM</span>
                </div>
                <nav style={styles.nav}>
                    <NavLink
                        to="/"
                        style={({ isActive }) => ({
                            ...styles.link,
                            ...(isActive ? styles.activeLink : {})
                        })}
                    >
                        <FontAwesomeIcon icon={faHome} style={styles.linkIcon} />
                        <span style={styles.linkText}>Accueil</span>
                    </NavLink>
                    <NavLink
                        to="/recherche-client"
                        style={({ isActive }) => ({
                            ...styles.link,
                            ...(isActive ? styles.activeLink : {})
                        })}
                    >
                        <FontAwesomeIcon icon={faSearch} style={styles.linkIcon} />
                        <span style={styles.linkText}>Recherche client</span>
                    </NavLink>

                    {visitedContracts && (
                        <NavLink
                            to="/deplacement"
                            style={({ isActive }) => ({
                                ...styles.link,
                                ...(isActive ? styles.activeLink : {})
                            })}
                        >
                            <FontAwesomeIcon icon={faExchangeAlt} style={styles.linkIcon} />
                            <span style={styles.linkText}>Déplacement contrat</span>
                        </NavLink>
                    )}

                    {(user?.role === 'CONSEIL_CLIENT' || user?.role === 'ADMIN') && (
                        <NavLink
                            to="/validations"
                            style={({ isActive }) => ({
                                ...styles.link,
                                ...(isActive ? styles.activeLink : {})
                            })}
                        >
                            <FontAwesomeIcon icon={faCheckCircle} style={styles.linkIcon} />
                            <span style={styles.linkText}>Validations</span>
                        </NavLink>
                    )}

                    {user?.role === 'UTILISATEUR_METIER' && (
                        <NavLink
                            to="/configuration"
                            style={({ isActive }) => ({
                                ...styles.link,
                                ...(isActive ? styles.activeLink : {})
                            })}
                        >
                            <FontAwesomeIcon icon={faCog} style={styles.linkIcon} />
                            <span style={styles.linkText}>Configuration</span>
                        </NavLink>
                    )}

                    {(user?.role === 'CONSEIL_CLIENT' || user?.role === 'UTILISATEUR_METIER' || user?.role === 'ADMIN') && (
                        <NavLink
                            to="/historique"
                            style={({ isActive }) => ({
                                ...styles.link,
                                ...(isActive ? styles.activeLink : {})
                            })}
                        >
                            <FontAwesomeIcon icon={faHistory} style={styles.linkIcon} />
                            <span style={styles.linkText}>Historique</span>
                        </NavLink>
                    )}
                </nav>
                <div style={styles.userInfo}>
                    <div style={styles.userName} title={`${user?.prenom} ${user?.nom}`}>
                        {user?.prenom} {user?.nom}
                    </div>
                    <div style={styles.role}>
                        {user?.role === 'CONSEIL_CLIENT' ? 'Conseiller' :
                            user?.role === 'UTILISATEUR_METIER' ? 'Métier' : 'Admin'}
                    </div>
                    <button onClick={handleLogout} style={styles.logoutButton}>
                        <FontAwesomeIcon icon={faSignOutAlt} style={{ marginRight: '8px' }} />
                        Déconnexion
                    </button>
                </div>
            </aside>
            <main style={styles.main}>
                <Row className="mb-4">
                    <Col lg={12}>
                        <Breadcrumb listProps={{ className: "breadcrumb-primary" }}>
                            {items.map((item, index) => {
                                const isLast = index === items.length - 1;
                                return (
                                    <Breadcrumb.Item
                                        key={index}
                                        href={item.path}
                                        active={isLast}
                                        linkAs={!isLast && item.path ? NavLink : undefined}
                                        linkProps={!isLast && item.path ? { to: item.path } : undefined}
                                    >
                                        {item.label}
                                    </Breadcrumb.Item>
                                );
                            })}
                        </Breadcrumb>
                    </Col>
                </Row>
                <Outlet />
            </main>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#f4f6f8',
        fontFamily: "'Inter', sans-serif",
    },

    sidebar: {
        width: '330px',
        background: 'linear-gradient(180deg, #1a1a1a, #111)',
        color: '#fff',
        padding: '2rem 1.2rem',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        boxShadow: '6px 0 25px rgba(0,0,0,0.25)',
        borderRight: '1px solid rgba(255,255,255,0.05)',
    },

    logo: {
        fontSize: '1.6rem',
        fontWeight: 'bold',
        marginBottom: '2.5rem',
        textAlign: 'center',
        letterSpacing: '1px',
    },

    logoText: {
        color: '#fff',
    },

    logoHighlight: {
        color: '#FF8C00',
        marginLeft: '5px',
        textShadow: '0 0 15px rgba(255,140,0,0.4)',
    },

    nav: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
    },

    link: {
        color: '#ddd',
        textDecoration: 'none',
        padding: '0.9rem 1rem',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '0.95rem',
        transition: 'all 0.25s ease',
        cursor: 'pointer',
    },

    activeLink: {
        background: 'linear-gradient(135deg, #FF8C00, #ff7a00)',
        color: '#000',
        fontWeight: 600,
        boxShadow: '0 6px 15px rgba(255,140,0,0.35)',
    },

    linkHover: {
        backgroundColor: '#2a2a2a',
        transform: 'translateX(5px)',
    },

    linkIcon: {
        width: '20px',
        textAlign: 'center',
    },

    linkText: {
        flex: 1,
    },

    userInfo: {
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingTop: '1.5rem',
        marginTop: '1rem',
    },

    userName: {
        fontWeight: 600,
        marginBottom: '0.3rem',
    },

    role: {
        color: '#FF8C00',
        marginBottom: '1rem',
        fontSize: '0.8rem',
        textTransform: 'uppercase',
        letterSpacing: '1px',
    },

    logoutButton: {
        backgroundColor: 'transparent',
        color: '#FF8C00',
        border: '1px solid #FF8C00',
        padding: '0.6rem',
        borderRadius: '10px',
        cursor: 'pointer',
        width: '100%',
        fontWeight: 500,
        transition: 'all 0.25s',
    },

    logoutHover: {
        backgroundColor: '#FF8C00',
        color: '#000',
    },

    main: {
        flex: 1,
        padding: '2rem',
        backgroundColor: '#fff',
        borderRadius: '20px 0 0 20px',
        boxShadow: 'inset 0 0 20px rgba(0,0,0,0.03)',
    },
};

export default Layout;