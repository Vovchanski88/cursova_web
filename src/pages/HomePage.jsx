import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CompaniesSection from '../components/CompaniesSection';
import ArticlesSection from '../components/ArticlesSection';
import NewsSection from '../components/NewsSection';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../components/firebase';
import '../styles/HomePage.css';
import '../styles/HeroSection.css';
import '../styles/base.css';
import LoadingSpinner from '../components/Auth/LoadingSpinner';

function HomePage() {
    const [avgSalary, setAvgSalary] = useState(0);
    const [time, setTime] = useState(new Date());
    const [jobCount, setJobCount] = useState(0);
    const [city, setCity] = useState('Львів');
    const [loading, setLoading] = useState(true);

    // Середня зарплата – умовні дані
    useEffect(() => {
        const fetchVacancies = async () => {
            try {
                const selectedCity = localStorage.getItem('selectedCity') || 'Київ';
                setCity(selectedCity);

                const querySnapshot = await getDocs(collection(db, "vacancies"));
                const vacanciesList = [];
                querySnapshot.forEach((doc) => {
                    vacanciesList.push(doc.data());
                });

                // Розрахунок середньої зарплати
                const salaries = vacanciesList.map(job => job.salary);
                const average = salaries.length > 0
                    ? salaries.reduce((acc, val) => acc + val, 0) / salaries.length
                    : 0;
                setAvgSalary(Math.round(average));

                // Кількість вакансій
                setJobCount(vacanciesList.length);
            } catch (error) {
                console.error("Error fetching vacancies: ", error);
            } finally {
                setLoading(false);
            }
        };
        fetchVacancies();

        // Поточний час
        const interval = setInterval(() => {
            setTime(new Date());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    if (loading) return <LoadingSpinner />;

    return (
        <div className="home-page">
            <main className="mainContent">
                <div className="heroSection">
                    <h1>Втомився від пошуку роботи?</h1>
                    <h2>Ласкаво просимо на платформу для пошуку робочих вакансій!</h2>

                    <div className="stats-container">
                        <div className="stat-card">
                            <div className="stat-icon">📊</div>
                            <div className="stat-value">{jobCount}</div>
                            <div className="stat-label">актуальних вакансій</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon">💰</div>
                            <div className="stat-value">{avgSalary}$</div>
                            <div className="stat-label">середня зарплата</div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon">⏱️</div>
                            <div className="stat-value">{time.toLocaleTimeString()}</div>
                            <div className="stat-label">поточний час</div>
                        </div>
                    </div>
                    <Link to="/vacancies" className="cta-button">
                        Переглянути вакансії
                    </Link>

                </div>
                <CompaniesSection />
                <ArticlesSection />
                <NewsSection />
            </main>

        </div>
    );
}

export default HomePage;