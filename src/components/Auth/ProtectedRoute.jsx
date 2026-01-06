import { Navigate, useLocation } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
import LoadingSpinner from './LoadingSpinner';
import {useEffect} from "react";

const ProtectedRoute = ({ children }) => {
    const location = useLocation();
    const [user, loading, error] = useAuthState(auth);

    if (loading) return <LoadingSpinner />;

    useEffect(() => {
        if (error) {
            console.error('Firebase auth error:', error);
        }
    }, [error]);

    if (error) {
        console.error('Authentication error:', error);
        return <div>Помилка аутентифікації</div>;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;
