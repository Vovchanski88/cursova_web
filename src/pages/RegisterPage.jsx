import { useState } from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import { createUserWithEmailAndPassword, signInWithPopup, sendSignInLinkToEmail } from 'firebase/auth';
import { auth, googleProvider } from '../components/firebase'; // Import googleProvider
import '../styles/auth.css';

const RegisterPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [emailLinkSent, setEmailLinkSent] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError('Паролі не співпадають');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            const from = location.state?.from?.pathname || '/profile';
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err.code));
        } finally {
            setLoading(false);
        }
    };
    const handleGoogleRegister = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            const from = location.state?.from?.pathname || '/profile';
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err.code));
        }
    };

    const getErrorMessage = (code) => {
        switch(code) {
            case 'auth/email-already-in-use':
                return 'Цей email вже використовується';
            case 'auth/invalid-email':
                return 'Невірний формат email';
            case 'auth/weak-password':
                return 'Пароль повинен містити щонайменше 6 символів';
            case 'auth/popup-closed-by-user':
                return 'Реєстрація через Google скасовано';
            case 'auth/account-exists-with-different-credential':
                return 'Цей email вже використовується з іншим методом входу';
            default:
                return 'Помилка реєстрації. Спробуйте ще раз';
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Реєстрація</h2>

                {error && <div className="auth-error">{error}</div>}
                {emailLinkSent && (
                    <div className="success-message">
                        Посилання для реєстрації відправлено на вашу пошту. Перевірте свою електронну пошту.
                    </div>
                )}

                <div className="social-auth">
                    <button onClick={handleGoogleRegister} className="social-button google-button">
                        Зареєструватися через Google
                    </button>
                </div>

                <div className="divider">або</div>

                <form onSubmit={handleRegister}>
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

                    <div className="form-group">
                        <label htmlFor="password">Пароль</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Створіть пароль (мінімум 6 символів)"
                            minLength="6"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Підтвердіть пароль</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            placeholder="Повторіть пароль"
                        />
                    </div>

                    <button type="submit" disabled={loading} className="auth-button">
                        {loading ? 'Реєстрація...' : 'Зареєструватися'}
                    </button>
                </form>

                <div className="auth-links">
                    <Link to="/login">Вже маєте акаунт? Увійти</Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;