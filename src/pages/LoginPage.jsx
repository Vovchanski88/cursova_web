import { useState } from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from 'firebase/auth';
import { auth, googleProvider } from '../components/firebase';
import '../styles/auth.css';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [emailLinkSent, setEmailLinkSent] = useState(false);
    const [showResetPassword, setShowResetPassword] = useState(false);
    const [resetEmailSent, setResetEmailSent] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await signInWithEmailAndPassword(auth, email, password);
            const from = location.state?.from?.pathname || '/profile';
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err.code));
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            const from = location.state?.from?.pathname || '/profile';
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err.code));
        }
    };
    const handlePasswordReset = async () => {
        if (!email) {
            setError('Будь ласка, введіть email для скидання пароля');
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            setResetEmailSent(true);
            setError('');
        } catch (err) {
            setError(getErrorMessage(err.code));
        }
    };

    const getErrorMessage = (code) => {
        switch(code) {
            case 'auth/invalid-email':
                return 'Невірний формат email';
            case 'auth/user-disabled':
                return 'Обліковий запис вимкнено';
            case 'auth/user-not-found':
                return 'Користувача не знайдено';
            case 'auth/wrong-password':
                return 'Невірний пароль';
            case 'auth/popup-closed-by-user':
                return 'Вхід через Google скасовано';
            case 'auth/account-exists-with-different-credential':
                return 'Цей email вже використовується з іншим методом входу';
            case 'auth/too-many-requests':
                return 'Забагато спроб. Спробуйте пізніше';
            default:
                return 'Помилка входу. Спробуйте ще раз';
        }
    };


    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Вхід в акаунт</h2>

                {error && <div className="auth-error">{error}</div>}
                {emailLinkSent && <div className="success-message">Посилання для входу відправлено на вашу пошту</div>}
                {resetEmailSent && <div className="success-message">Посилання для скидання пароля відправлено на вашу пошту</div>}

                <div className="social-auth">
                    <button onClick={handleGoogleLogin} className="social-button google-button">
                        Увійти через Google
                    </button>
                </div>
                <div className="divider">або</div>
                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="Введіть ваш email"
                        />
                    </div>

                    {!showResetPassword && (
                        <>
                            <div className="form-group">
                                <label htmlFor="password">Пароль</label>
                                <input
                                    type="password"
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="Введіть пароль"
                                />
                            </div>

                            <div className="forgot-password">
                                <a href="#" onClick={(e) => {
                                    e.preventDefault();
                                    setShowResetPassword(true);
                                }}>
                                    Забули пароль?
                                </a>
                            </div>

                            <button type="submit" disabled={loading} className="auth-button">
                                {loading ? 'Вхід...' : 'Увійти'}
                            </button>
                        </>
                    )}

                    {showResetPassword && (
                        <>
                            <p className="reset-password-text">
                                Введіть email, на який ми відправимо посилання для скидання пароля
                            </p>
                            <button
                                type="button"
                                onClick={handlePasswordReset}
                                className="auth-button"
                            >
                                Надіслати посилання
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowResetPassword(false)}
                                className="auth-button secondary-button"
                            >
                                Назад
                            </button>
                        </>
                    )}
                </form>


                <div className="auth-links">
                    <Link to="/register">Ще не маєте акаунту? Зареєструватися</Link>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;