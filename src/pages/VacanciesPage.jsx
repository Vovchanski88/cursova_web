import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {collection, getDocs, query, where, addDoc, updateDoc, setDoc, doc} from 'firebase/firestore';
import { db, auth } from '../components/firebase';
import FilterPanel from '../components/FilterPanel';
import JobList from '../components/JobList';
import LoadingSpinner from '../components/Auth/LoadingSpinner';

function VacanciesPage() {
    const [loading, setLoading] = useState(true);
    const [vacancies, setVacancies] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const location = useLocation();
    const navigate = useNavigate();
    const [filters, setFilters] = useState({
        salaryMin: "",
        salaryMax: "",
        city: "all",
        company: "all"
    });

    // Отримуємо початкову компанію з URL параметрів (якщо є)
    const initialCompany = new URLSearchParams(location.search).get('company');

    // Отримання вакансій з Firestore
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

    // Фільтрація вакансій при зміні фільтрів
    useEffect(() => {
        const results = vacancies.filter(job => {
            const salaryMin = parseInt(filters.salaryMin) || 0;
            const salaryMax = parseInt(filters.salaryMax) || Infinity;
            return (
                job.salary >= salaryMin &&
                job.salary <= salaryMax &&
                (filters.city === "all" || job.city === filters.city) &&
                (filters.company === "all" || job.company === filters.company)
            );
        });
        setFilteredJobs(results);
    }, [filters, vacancies]);

    const checkApplicationStatus = async (jobId) => {
        if (!auth.currentUser) return false;

        try {
            const docRef = doc(db, "users", auth.currentUser.uid, "applications", `${jobId}_${auth.currentUser.uid}`);
            const docSnap = await getDoc(docRef);
            return docSnap.exists();
        } catch (error) {
            console.error("Error checking application:", error);
            return false;
        }
    };

    // Обробник зміни фільтрів
    const handleFilterChange = (filterName, value) => {
        setFilters(prev => ({
            ...prev,
            [filterName]: value
        }));
    };

    // Обробник сортування
    const handleSortChange = (criteria) => {
        const sorted = [...filteredJobs].sort((a, b) => {
            if (criteria === "salary") return b.salary - a.salary;
            if (criteria === "date") return new Date(b.date) - new Date(a.date);
            return 0;
        });
        setFilteredJobs(sorted);
    };

    // Обробник подачі заявки
    const handleApply = async (job) => {
        if (!auth.currentUser) {
            navigate('/login', { state: { from: location } });
            return;
        }

        try {
            const applicationId = `${job.id}_${auth.currentUser.uid}`;

            // Оновлюємо історію
            await setDoc(doc(db, "users", auth.currentUser.uid, "history", applicationId), {
                jobId: job.id,
                position: job.position,
                company: job.company,
                salary: job.salary,
                location: job.city,
                status: "applied",
                appliedDate: new Date().toISOString(),
                viewDate: new Date().toISOString(),
                userId: auth.currentUser.uid
            }, { merge: true });

            // Додаємо заявку
            await setDoc(doc(db, "users", auth.currentUser.uid, "applications", applicationId), {
                jobId: job.id,
                position: job.position,
                company: job.company,
                status: "pending",
                appliedDate: new Date().toISOString()
            }, { merge: true });

            alert("Ваша заявка успішно подана!");
        } catch (error) {
            console.error("Error applying for job:", error);
            alert("Помилка при подачі заявки: " + error.message);
        }
    };



    if (loading) return <LoadingSpinner />;

    return (
        <div className="container">
            <h1>Список відкритих вакансій</h1>

            <FilterPanel
                filters={filters}
                onFilterChange={handleFilterChange}
                onSortChange={handleSortChange}
                initialCompany={initialCompany}
                cities={['Київ', 'Львів', 'Одеса', 'Харків', 'Дніпро']}
                positions={['Frontend Developer', 'Backend Developer', 'UI/UX Designer', 'Data Analyst', 'Project Manager']}
            />

            <div className="results-info">
                <p>Знайдено {filteredJobs.length} вакансій</p>
            </div>

            <JobList
                jobs={filteredJobs}
                onApply={handleApply}
            />
        </div>
    );
}

export default VacanciesPage;