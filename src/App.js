import React from "react";
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Article from "./pages/Article";
import HomePage from './pages/HomePage';
import VacanciesPage from './pages/VacanciesPage';
import Footer from './components/Footer';
import Header from './components/Header';
import './styles/Header.css';
import './styles/Footer.css';
import './App.css';
import JobDetail from "./components/JobDetail";
import Search from "./pages/Search";
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import ProfilePage from "./pages/ProfilePage";

function App() {
    return (
        <Router>
            <div className="app-container">
                <Header />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/vacancies" element={<VacanciesPage />} />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <ProfilePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="/article/:id" element={<Article />} />
                    <Route path="/vacancies/:id" element={<JobDetail />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                </Routes>
                <Footer />
            </div>
        </Router>
    );
}

export default App;