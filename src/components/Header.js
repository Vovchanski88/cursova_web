import React, {useEffect, useState} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faBriefcase, faUser, faSearch, faHome, faSignOutAlt, faSignInAlt} from '@fortawesome/free-solid-svg-icons';
import '../styles/Header.css'; // Імпортуємо стилі для хедера
import { auth } from './firebase';

function Header() {
    const location = useLocation();
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            setUser(user);
        });
        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        try {
            await auth.signOut();
            navigate('/login');
        } catch (error) {
            console.error("Помилка виходу: ", error);
        }
    };

    return (
        <header className="header-container">
            <nav className="nav-wrapper">
                {/* ЛІВА ЧАСТИНА: Загальна навігація (видима всім і завжди) */}
                <div className="nav-left">
                    <Link to="/" className="nav-link">
                        <FontAwesomeIcon icon={faHome} /> Головна
                    </Link>
                    <Link to="/vacancies" className="nav-link">
                        <FontAwesomeIcon icon={faBriefcase} /> Вакансії
                    </Link>
                    <Link to="/search" className="nav-link">
                        <FontAwesomeIcon icon={faSearch} /> Пошук
                    </Link>
                </div>

                {/* ПРАВА ЧАСТИНА: Авторизація (змінюється залежно від стану) */}
                <div className="nav-right">
                    {user ? (
                        <>
                            <span className="welcome-text">Привіт, {user.displayName || user.email}!</span>
                            <Link to="/profile" className="nav-link profile-link">
                                <FontAwesomeIcon icon={faUser} /> Профіль
                            </Link>
                            <button onClick={handleLogout} className="logout-btn">
                                <FontAwesomeIcon icon={faSignOutAlt} /> Вийти
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="login-btn">
                            <FontAwesomeIcon icon={faSignInAlt} /> Увійти
                        </Link>
                    )}
                </div>
            </nav>
        </header>
    );
};

export default Header;