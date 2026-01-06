import React, {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faBriefcase,
    faSearch,
    faMapMarkerAlt,
    faMoneyBillWave
} from '@fortawesome/free-solid-svg-icons';
import '../styles/search.css';
import {collection, getDoc, getDocs} from 'firebase/firestore';
import { db } from '../components/firebase';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/Auth/LoadingSpinner';
import { auth } from '../components/firebase';
import { doc, setDoc } from 'firebase/firestore';

const Search = () => {
    const location = useLocation();
    const [category, setCategory] = useState('');
    const [city, setCity] = useState('');
    const [minSalary, setMinSalary] = useState(0);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [vacancies, setVacancies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [appliedJobs, setAppliedJobs] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        const fetchVacancies = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "vacancies"));
                const vacanciesList = [];
                querySnapshot.forEach((doc) => {
                    vacanciesList.push({ id: doc.id, ...doc.data() });
                });
                setVacancies(vacanciesList);
                setFilteredJobs(vacanciesList);
            } catch (error) {
                console.error("Error fetching vacancies: ", error);
            } finally {
                setLoading(false);
            }
        };
        fetchVacancies();
    }, []);

    useEffect(() => {
        if (location.state?.category) {
            const categoryFromState = location.state.category.toLowerCase();
            setCategory(categoryFromState);
            filterJobs(categoryFromState, '', 0);
        }
    }, [location.state, vacancies]);
    useEffect(() => {
        const checkApplications = async () => {
            if (!auth.currentUser) return;

            const statuses = {};
            for (const job of filteredJobs) {
                const docRef = doc(db, "users", auth.currentUser.uid, "applications", `${job.id}_${auth.currentUser.uid}`);
                const docSnap = await getDoc(docRef);
                statuses[job.id] = docSnap.exists();
            }
            setAppliedJobs(statuses);
        };

        checkApplications();
    }, [filteredJobs, auth.currentUser]);

    const filterJobs = (category, city, minSalary) => {
        const results = vacancies.filter(job => {
            // Перевіряємо чи посада містить ключове слово категорії
            const jobPositionLower = job.position.toLowerCase();
            const matchesCategory = !category ||
                jobPositionLower.includes(category.toLowerCase());
            const matchesCity = !city ||
                job.city.toLowerCase().includes(city.toLowerCase());
            const matchesSalary = job.salary >= minSalary;
            return matchesCategory && matchesCity && matchesSalary;
        });
        setFilteredJobs(results);
    };

    const handleApply = async (job) => {
        if (!auth.currentUser) {
            navigate('/login', { state: { from: location } });
            return;
        }

        try {
            const applicationId = `${job.id}_${auth.currentUser.uid}`;

            // Додати в історію
            await setDoc(doc(db, "users", auth.currentUser.uid, "history", applicationId), {
                jobId: job.id,
                position: job.position,
                company: job.company,
                salary: job.salary,
                location: job.city,
                status: "applied",
                appliedDate: new Date().toISOString(),
                viewDate: new Date().toISOString()
            }, { merge: true });

            // Додати в заявки
            await setDoc(doc(db, "users", auth.currentUser.uid, "applications", applicationId), {
                jobId: job.id,
                position: job.position,
                company: job.company,
                status: "pending",
                appliedDate: new Date().toISOString()
            }, { merge: true });

            setAppliedJobs(prev => ({ ...prev, [job.id]: true }));
            alert('Заявку успішно подано!');
        } catch (error) {
            console.error("Помилка при подачі заявки:", error);
        }
    };

    const handleSearch = () => {
        filterJobs(category, city, minSalary);
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="search-container">
            <header>
                <h1>Пошук роботи</h1>
            </header>

            <main>
                <form className="search-form">
                    <div className="form-group">
                        <label htmlFor="category">
                            <FontAwesomeIcon icon={faBriefcase} /> Категорія:
                        </label>
                        <select
                            id="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">Усі категорії</option>
                            <option value="developer">Розробник</option>
                            <option value="designer">Дизайнер</option>
                            <option value="manager">Менеджер</option>
                            <option value="analyst">Аналітик</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="city">
                            <FontAwesomeIcon icon={faMapMarkerAlt} /> Регіон:
                        </label>
                        <select
                            id="city"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                        >
                            <option value="">Усі міста</option>
                            <option value="Київ">Київ</option>
                            <option value="Львів">Львів</option>
                            <option value="Одеса">Одеса</option>
                            <option value="Харків">Харків</option>
                            <option value="Дніпро">Дніпро</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="salary">
                            <FontAwesomeIcon icon={faMoneyBillWave} /> Мінімальна зарплата:
                        </label>
                        <input
                            type="number"
                            id="salary"
                            value={minSalary}
                            onChange={(e) => setMinSalary(Number(e.target.value))}
                            placeholder="Введіть суму"
                        />
                    </div>

                    <button
                        type="button"
                        className="search-button"
                        onClick={handleSearch}
                    >
                        <FontAwesomeIcon icon={faSearch} /> Шукати
                    </button>
                </form>

                <div className="job-grid">
                    {filteredJobs.length === 0 ? (
                        <p>На жаль, вакансії не знайдено за вашими критеріями.</p>
                    ) : (
                        filteredJobs.map(job => (
                            <JobCard
                                key={job.id}
                                job={job}
                                onApply={handleApply}
                                isApplied={appliedJobs[job.id] || false}
                            />
                        ))
                    )}
                </div>
            </main>
        </div>
    );
};

export default Search;