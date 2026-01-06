import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faArrowLeft, faCheckCircle} from '@fortawesome/free-solid-svg-icons';
import {doc, getDoc, collection, addDoc, query, where, getDocs, updateDoc, setDoc} from 'firebase/firestore';
import { db, auth } from './firebase';
import '../styles/job-detail.css';
import LoadingSpinner from '../components/Auth/LoadingSpinner';

const JobDetail = () => {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applied, setApplied] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const docRef = doc(db, "vacancies", id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const jobData = { id: docSnap.id, ...docSnap.data() };
                    setJob(jobData);

                    if (auth.currentUser) {
                        // Додаємо в історію тільки якщо користувач авторизований
                        await addToHistory(jobData);
                        // Перевіряємо чи вже подана заявка
                        await checkIfApplied(docSnap.id);
                    }
                }
            } catch (error) {
                console.error("Error fetching job:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    const addToHistory = async (jobData) => {
        if (!auth.currentUser) return;

        try {
            const historyDocRef = doc(db, "users", auth.currentUser.uid, "history", `${jobData.id}_${auth.currentUser.uid}`);

            // Використовуємо setDoc з merge: true для уникнення дублікатів
            await setDoc(historyDocRef, {
                jobId: jobData.id,
                position: jobData.position,
                company: jobData.company,
                salary: jobData.salary,
                location: jobData.city,
                viewDate: new Date().toISOString(),
                status: "viewed",
                userId: auth.currentUser.uid
            }, { merge: true });
        } catch (error) {
            console.error("Error adding to history:", error);
        }
    };

    const checkIfApplied = async (jobId) => {
        try {
            const docRef = doc(db, "users", auth.currentUser.uid, "applications", `${jobId}_${auth.currentUser.uid}`);
            const docSnap = await getDoc(docRef);
            setApplied(docSnap.exists());
        } catch (error) {
            console.error("Error checking application status:", error);
        }
    };

    const handleApply = async () => {
        if (!auth.currentUser) {
            navigate('/login');
            return;
        }

        try {
            // Generate a consistent ID for both history and application
            const applicationId = `${id}_${auth.currentUser.uid}`;

            // Update or create in history
            const historyDocRef = doc(db, "users", auth.currentUser.uid, "history", applicationId);
            await setDoc(historyDocRef, {
                jobId: id,
                position: job.position,
                company: job.company,
                salary: job.salary,
                location: job.city,
                viewDate: new Date().toISOString(),
                status: "applied",
                appliedDate: new Date().toISOString(),
                userId: auth.currentUser.uid
            }, { merge: true });

            // Add to applications collection with the same ID
            const applicationDocRef = doc(db, "users", auth.currentUser.uid, "applications", applicationId);
            await setDoc(applicationDocRef, {
                jobId: id,
                userId: auth.currentUser.uid,
                position: job.position,
                company: job.company,
                appliedDate: new Date().toISOString(),
                status: "pending"
            }, { merge: true });

            setApplied(true);
            alert('Ваша заявка успішно подана!');
        } catch (error) {
            console.error("Error applying for job:", error);
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!job) return <div className="container">Вакансія не знайдена</div>;

    return (
        <div className="container">
            <nav className="job-nav">
                <Link to="/vacancies" className="nav-link">
                    <FontAwesomeIcon icon={faArrowLeft} /> Назад до вакансій
                </Link>
            </nav>

            <header>
                <h1>{job.position}</h1>
            </header>

            <main className="container">
                <img src={job.logo} alt={job.company} className="company-logo" />

                <div className="job-info">
                    <p><strong>Компанія:</strong> {job.company}</p>
                    <p><strong>Місто:</strong> {job.city}</p>
                    <p><strong>Вимоги:</strong> {job.requirements}</p>
                    <p><strong>Зарплата:</strong> ${job.salary}</p>

                    <h3>Опис вакансії:</h3>
                    <p>{job.description}</p>

                    <h3>Обов'язки:</h3>
                    <p>{job.responsibilities}</p>

                    {applied ? (
                        <button className="applied-button" disabled>
                            <FontAwesomeIcon icon={faCheckCircle} /> Заявку подано
                        </button>
                    ) : (
                        <button className="apply-button" onClick={handleApply}>
                            Подати заяву
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
};

export default JobDetail;