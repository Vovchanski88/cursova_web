import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUser,
    faPhone,
    faEnvelope,
    faMapMarkerAlt,
    faBriefcase,
    faGraduationCap,
    faHistory,
    faLanguage,
    faCertificate,
    faFileUpload,
    faEye,
    faEyeSlash,
    faBookmark,
    faTrashAlt,
    faSearch,
    faCheckCircle,
    faClock,
    faPlus,
    faEllipsisH,
    faTimesCircle
} from '@fortawesome/free-solid-svg-icons';
import '../styles/profile.css';
import '../styles/resume.css';
import '../styles/Favorites.css';
import '../styles/history.css';
import { articles } from '../components/articlesData';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs, addDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../components/firebase';

const ProfilePage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [user, loading] = useAuthState(auth);
    const [appliedJobs, setAppliedJobs] = useState({});

    const [activeMainTab, setActiveMainTab] = useState('profile'); // 'profile', 'resumes', 'history', 'favorites'
    const [activeProfileTab, setActiveProfileTab] = useState('basic'); // Профільні вкладки
    const [applications, setApplications] = useState([]);
    const [loadingApplications, setLoadingApplications] = useState(false);

    // Profile data state
    const [formData, setFormData] = useState({
        profilePhoto: '',
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        socialLinks: { linkedIn: '', github: '', other: '' },
        city: '',
        country: '',
        readyToRelocate: false,
        readyForBusinessTrips: false,
        desiredPosition: '',
        desiredSalary: '',
        salaryCurrency: 'UAH',
        employmentType: 'full',
        industries: [],
        educationLevel: '',
        institutions: [{ name: '', specialty: '', degree: '', startYear: '', endYear: '' }],
        workExperience: [{ position: '', company: '', startDate: '', endDate: '', responsibilities: '', achievements: '' }],
        technicalSkills: [],
        softSkills: [],
        languages: [{ name: '', level: '', certificate: false }],
        certificates: [],
        portfolioLinks: [],
        publications: '',
        hobbies: ''
    });

    // Resume data state
    const [resumes, setResumes] = useState([]);
    const [showNewResumeModal, setShowNewResumeModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [expandedResume, setExpandedResume] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const [resumeFormData, setResumeFormData] = useState({
        profession: 'developer',
        experience: '',
        skills: '',
        education: '',
        languages: '',
        projects: ''
    });

    // Favorites data state
    const [favorites, setFavorites] = useState([]);
    const [favoritesSearchTerm, setFavoritesSearchTerm] = useState('');

    // History data state
    const [jobHistory, setJobHistory] = useState([]);
    const [historySearchTerm, setHistorySearchTerm] = useState('');

    const professionMapping = {
        developer: "Розробник",
        designer: "Дизайнер",
        manager: "Менеджер",
        marketing: "Маркетинг",
        sales: "Продажі",
        support: "Підтримка",
        finance: "Фінанси",
        hr: "HR"
    };

    // Load all user data from Firestore
    useEffect(() => {
        if (!user) return;

        const loadUserData = async () => {
            try {
                // Load profile data
                const profileRef = doc(db, 'profiles', user.uid);
                const profileSnap = await getDoc(profileRef);
                if (profileSnap.exists()) {
                    setFormData(profileSnap.data());
                }

                // Load resumes
                const resumesQuery = query(collection(db, 'resumes'), where('userId', '==', user.uid));
                const resumesSnapshot = await getDocs(resumesQuery);
                const resumesData = resumesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setResumes(resumesData);

                // Load favorites
                const favoritesQuery = query(collection(db, 'favorites'), where('userId', '==', user.uid));
                const favoritesSnapshot = await getDocs(favoritesQuery);
                const favoritesData = favoritesSnapshot.docs.map(doc => doc.data().articleId);
                setFavorites(favoritesData);

                // Load history
                const historyRef = collection(db, "users", user.uid, "history");
                const historySnapshot = await getDocs(historyRef);
                const historyData = historySnapshot.docs.map(doc => ({
                    id: doc.id, // ID документа в історії
                    jobId: doc.data().jobId, // ID вакансії з Firestore
                    ...doc.data()
                }));
                setJobHistory(historyData);

                // Set active tab based on URL
                const hash = location.hash.substring(1);
                if (hash === 'resumes' || hash === 'history' || hash === 'favorites') {
                    setActiveMainTab(hash);
                }
            } catch (error) {
                console.error('Error loading user data:', error);
            }
        };
        loadUserData();
    }, [user, location]);

    const fetchApplications = async () => {
        if (!user) return;

        setLoadingApplications(true);
        try {
            const idToken = await user.getIdToken();
            const response = await fetch(`https://your-firebase-function-url/api/applications/${user.uid}`, {
                headers: {
                    'Authorization': `Bearer ${idToken}`
                }
            });
            const data = await response.json();
            setApplications(data);
        } catch (error) {
            console.error('Error fetching applications:', error);
        } finally {
            setLoadingApplications(false);
        }
    };

    // Викликаємо при завантаженні компонента
    useEffect(() => {
        fetchApplications();
    }, [user]);


    // Profile functions
    const calculateProgress = () => {
        let filledFields = 0;
        let totalFields = 0;

        if (formData.firstName) filledFields++;
        if (formData.lastName) filledFields++;
        if (formData.phone) filledFields++;
        if (formData.email) filledFields++;
        totalFields += 4;

        if (formData.desiredPosition) filledFields++;
        totalFields += 1;

        return Math.round((filledFields / totalFields) * 100);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleArrayChange = (arrayName, index, field, value) => {
        setFormData(prev => {
            const newArray = [...prev[arrayName]];
            newArray[index][field] = value;
            return {
                ...prev,
                [arrayName]: newArray
            };
        });
    };

    const addArrayItem = (arrayName, newItem) => {
        setFormData(prev => ({
            ...prev,
            [arrayName]: [...prev[arrayName], newItem]
        }));
    };

    const removeArrayItem = (arrayName, index) => {
        setFormData(prev => ({
            ...prev,
            [arrayName]: prev[arrayName].filter((_, i) => i !== index)
        }));
    };

    const handleFileUpload = (field, file) => {
        if (field === 'profilePhoto') {
            const reader = new FileReader();
            reader.onload = (e) => {
                setFormData(prev => ({
                    ...prev,
                    profilePhoto: e.target.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            alert("Будь ласка, увійдіть в систему");
            return;
        }

        try {
            // Зберігаємо всі дані форми в Firestore
            await setDoc(doc(db, "profiles", user.uid), formData, { merge: true });
            alert("✅ Профіль успішно оновлено!");
        } catch (error) {
            console.error("Помилка при збереженні:", error);
            alert("❌ Помилка при збереженні профілю");
        }
    };

    // Resume functions
    const handleResumeInputChange = (e) => {
        const { name, value } = e.target;
        setResumeFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleResumeSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            alert('Будь ласка, увійдіть в систему');
            return;
        }

        try {
            const newResume = {
                profession: resumeFormData.profession,
                experience: resumeFormData.experience,
                skills: resumeFormData.skills,
                education: resumeFormData.education,
                languages: resumeFormData.languages,
                projects: resumeFormData.projects,
                userId: user.uid,
                userName: user.displayName || "Користувач",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            const docRef = await addDoc(collection(db, 'resumes'), newResume);
            setResumes(prev => [...prev, { id: docRef.id, ...newResume }]);
            setShowNewResumeModal(false);
            setResumeFormData({
                profession: 'developer',
                experience: '',
                skills: '',
                education: '',
                languages: '',
                projects: ''
            });
            alert('Резюме успішно створено!');
        } catch (error) {
            console.error('Error adding resume:', error);
            alert('Помилка при створенні резюме');
        }
    };

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            alert('Будь ласка, виберіть файл');
            return;
        }

        try {
            // Тут код для завантаження файлу на сервер
            alert(`Файл ${selectedFile.name} успішно завантажено`);
            setShowUploadModal(false);
            setSelectedFile(null);
        } catch (error) {
            console.error('Помилка завантаження:', error);
            alert('Помилка при завантаженні файлу');
        }
    };


    const deleteResume = async (id) => {
        if (!window.confirm('Ви впевнені, що хочете видалити це резюме?')) return;

        try {
            await deleteDoc(doc(db, 'resumes', id));
            setResumes(prev => prev.filter(resume => resume.id !== id));
            alert('Резюме успішно видалено');
        } catch (error) {
            console.error('Error deleting resume:', error);
            alert('Помилка при видаленні резюме');
        }
    };

    const toggleResumeDetails = (id) => {
        setExpandedResume(expandedResume === id ? null : id);
    };

    // History functions
    const handleApply = async (job) => {
        if (!user) {
            navigate('/login', { state: { from: location } });
            return;
        }

        try {
            const applicationId = `${job.jobId}_${user.uid}`;

            // Оновлення історії
            const historyRef = doc(db, "users", user.uid, "history", applicationId);
            await setDoc(historyRef, {
                jobId: job.jobId,
                position: job.position,
                company: job.company,
                status: "applied",
                appliedDate: new Date().toISOString(),
                lastUpdated: new Date().toISOString()
            }, { merge: true });

            // Додавання заявки
            const applicationRef = doc(db, "users", user.uid, "applications", applicationId);
            await setDoc(applicationRef, {
                jobId: job.jobId,
                position: job.position,
                company: job.company,
                status: "pending",
                appliedDate: new Date().toISOString()
            }, { merge: true });

            // Оновлення локального стану
            setAppliedJobs(prev => ({
                ...prev,
                [job.jobId]: true
            }));

            alert("Заявку успішно подано!");
        } catch (error) {
            console.error("Помилка при подачі заявки:", error);
            alert("Помилка при подачі заявки");
        }
    };

    // 2. ВІДКЛИКАТИ ЗАЯВКУ (НОВА ФУНКЦІЯ)
    const cancelApplication = async (jobId) => {
        if (!user) return;
        if (!window.confirm("Ви впевнені, що хочете відкликати свою заявку на цю вакансію?")) return;

        try {
            const applicationId = `${jobId}_${user.uid}`;

            // Видаляємо документ заявки
            await deleteDoc(doc(db, "users", user.uid, "applications", applicationId));

            // Оновлюємо статус в історії на "viewed" (переглянуто), замість "applied"
            await setDoc(doc(db, "users", user.uid, "history", applicationId), {
                status: "viewed",
                appliedDate: null // Або deleteField()
            }, { merge: true });

            // Оновлюємо локальний стан
            setAppliedJobs(prev => {
                const newState = { ...prev };
                delete newState[jobId]; // Видаляємо з списку поданих
                return newState;
            });

            alert("Заявку успішно відкликано.");
        } catch (error) {
            console.error("Помилка при відкликанні заявки:", error);
            alert("Не вдалося відкликати заявку. Спробуйте пізніше.");
        }
    };

    const checkIfApplied = async (jobId) => {
        if (!user) return false;

        try {
            const applicationId = `${jobId}_${user.uid}`;
            const docRef = doc(db, "users", user.uid, "applications", applicationId);
            const docSnap = await getDoc(docRef);
            return docSnap.exists();
        } catch (error) {
            console.error("Error checking application:", error);
            return false;
        }
    };
    useEffect(() => {
        if (jobHistory.length > 0) {
            const checkApplications = async () => {
                const statuses = {};
                for (const job of jobHistory) {
                    statuses[job.jobId] = await checkIfApplied(job.jobId);
                }
                setAppliedJobs(statuses);
            };
            checkApplications();
        }
    }, [jobHistory, user]);

    const filteredHistory = jobHistory.filter(job =>
        job.position.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(historySearchTerm.toLowerCase())
    );

    // Favorites functions
    const searchJobsByResume = (resume) => {
        const professionMap = {
            developer: "developer",
            designer: "designer",
            manager: "manager",
            marketing: "marketing",
            sales: "sales",
            support: "support",
            finance: "finance",
            hr: "hr",
            analyst: "analyst"
        };

        const position = professionMap[resume.profession] || resume.profession;
        navigate('/search', {
            state: {
                category: position
            }
        });
    };

    if (loading) {
        return <div className="loading-spinner">Завантаження...</div>;
    }

    if (!user) {
        return <div>Будь ласка, увійдіть в систему</div>;
    }
    return (
        <div className="personal-data-container">
            <div className="personal-sidebar">
                <div className="profile-completion">
                    <h3>Заповненість профілю</h3>
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${calculateProgress()}%` }}></div>
                    </div>
                    <span>{calculateProgress()}%</span>
                </div>

                <nav>
                    <ul>
                        <li
                            className={activeMainTab === 'profile' ? 'active' : ''}
                            onClick={() => setActiveMainTab('profile')}
                        >
                            <FontAwesomeIcon icon={faUser} /> Профіль
                        </li>
                        <li
                            className={activeMainTab === 'resumes' ? 'active' : ''}
                            onClick={() => setActiveMainTab('resumes')}
                        >
                            <FontAwesomeIcon icon={faBriefcase} /> Резюме
                        </li>
                        <li
                            className={activeMainTab === 'history' ? 'active' : ''}
                            onClick={() => setActiveMainTab('history')}
                        >
                            <FontAwesomeIcon icon={faHistory} /> Історія
                        </li>
                        <li
                            className={activeMainTab === 'favorites' ? 'active' : ''}
                            onClick={() => setActiveMainTab('favorites')}
                        >
                            <FontAwesomeIcon icon={faBookmark} /> Обрані
                        </li>
                    </ul>
                </nav>
            </div>

            <div className="personal-main-content">
                {activeMainTab === 'profile' && (
                    <form onSubmit={handleProfileSubmit}>
                        <div className="profile-tabs">
                            <button
                                type="button"
                                className={activeProfileTab === 'basic' ? 'active' : ''}
                                onClick={() => setActiveProfileTab('basic')}
                            >
                                Основна інформація
                            </button>
                            <button
                                type="button"
                                className={activeProfileTab === 'professional' ? 'active' : ''}
                                onClick={() => setActiveProfileTab('professional')}
                            >
                                Професійна інформація
                            </button>
                            <button
                                type="button"
                                className={activeProfileTab === 'education' ? 'active' : ''}
                                onClick={() => setActiveProfileTab('education')}
                            >
                                Освіта
                            </button>
                            <button
                                type="button"
                                className={activeProfileTab === 'experience' ? 'active' : ''}
                                onClick={() => setActiveProfileTab('experience')}
                            >
                                Досвід роботи
                            </button>
                            <button
                                type="button"
                                className={activeProfileTab === 'skills' ? 'active' : ''}
                                onClick={() => setActiveProfileTab('skills')}
                            >
                                Навички
                            </button>
                            <button
                                type="button"
                                className={activeProfileTab === 'additional' ? 'active' : ''}
                                onClick={() => setActiveProfileTab('additional')}
                            >
                                Додатково
                            </button>

                        </div>

                        {activeProfileTab === 'basic' && (
                            <section className="form-section">
                                <h2><FontAwesomeIcon icon={faUser} /> Основна інформація</h2>

                                <div className="profile-photo-upload">
                                    <div className="photo-preview">
                                        {formData.profilePhoto ? (
                                            <img src={formData.profilePhoto} alt="Profile" />
                                        ) : (
                                            <div className="photo-placeholder">
                                                <FontAwesomeIcon icon={faUser} size="3x" />
                                            </div>
                                        )}
                                    </div>
                                    <label className="upload-btn">
                                        <FontAwesomeIcon icon={faFileUpload} /> Завантажити фото
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleFileUpload('profilePhoto', e.target.files[0])}
                                            hidden
                                        />
                                    </label>
                                </div>

                                <div className="form-group">
                                    <label>Ім'я</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Прізвище</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label><FontAwesomeIcon icon={faPhone} /> Телефон</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label><FontAwesomeIcon icon={faEnvelope} /> Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>LinkedIn</label>
                                    <input
                                        type="url"
                                        name="socialLinks.linkedIn"
                                        value={formData.socialLinks.linkedIn}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            socialLinks: {
                                                ...prev.socialLinks,
                                                linkedIn: e.target.value
                                            }
                                        }))}
                                        placeholder="https://linkedin.com/in/yourprofile"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>GitHub (якщо є)</label>
                                    <input
                                        type="url"
                                        name="socialLinks.github"
                                        value={formData.socialLinks.github}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            socialLinks: {
                                                ...prev.socialLinks,
                                                github: e.target.value
                                            }
                                        }))}
                                        placeholder="https://github.com/yourusername"
                                    />
                                </div>
                            </section>
                        )}

                        {activeProfileTab === 'professional' && (
                            <section className="form-section">
                                <h2><FontAwesomeIcon icon={faBriefcase} /> Професійна інформація</h2>

                                <div className="form-group">
                                    <label>Бажана посада</label>
                                    <input
                                        type="text"
                                        name="desiredPosition"
                                        value={formData.desiredPosition}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Бажана зарплата</label>
                                    <div className="salary-input-group">
                                        <input
                                            type="number"
                                            name="desiredSalary"
                                            value={formData.desiredSalary}
                                            onChange={handleChange}
                                        />
                                        <select
                                            name="salaryCurrency"
                                            value={formData.salaryCurrency}
                                            onChange={handleChange}
                                        >
                                            <option value="UAH">UAH</option>
                                            <option value="USD">USD</option>
                                            <option value="EUR">EUR</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Тип зайнятості</label>
                                    <select
                                        name="employmentType"
                                        value={formData.employmentType}
                                        onChange={handleChange}
                                    >
                                        <option value="full">Повна зайнятість</option>
                                        <option value="part">Часткова зайнятість</option>
                                        <option value="remote">Віддалена робота</option>
                                        <option value="project">Проектна робота</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Галузі</label>
                                    <div className="checkbox-group">
                                        {['IT', 'Фінанси', 'Маркетинг', 'Продажі', 'HR', 'Дизайн', 'Медицина', 'Освіта'].map(industry => (
                                            <label key={industry} className="checkbox-label">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.industries.includes(industry)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                industries: [...prev.industries, industry]
                                                            }));
                                                        } else {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                industries: prev.industries.filter(item => item !== industry)
                                                            }));
                                                        }
                                                    }}
                                                />
                                                {industry}
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label><FontAwesomeIcon icon={faMapMarkerAlt} /> Місцезнаходження</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        placeholder="Місто"
                                    />
                                    <input
                                        type="text"
                                        name="country"
                                        value={formData.country}
                                        onChange={handleChange}
                                        placeholder="Країна"
                                        className="mt-10"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="readyToRelocate"
                                            checked={formData.readyToRelocate}
                                            onChange={handleChange}
                                        />
                                        Готовність до переїзду
                                    </label>
                                </div>

                                <div className="form-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="readyForBusinessTrips"
                                            checked={formData.readyForBusinessTrips}
                                            onChange={handleChange}
                                        />
                                        Готовність до відряджень
                                    </label>
                                </div>
                            </section>
                        )}

                        {activeProfileTab === 'education' && (
                            <section className="form-section">
                                <h2><FontAwesomeIcon icon={faGraduationCap} /> Освіта</h2>

                                <div className="form-group">
                                    <label>Рівень освіти</label>
                                    <select
                                        name="educationLevel"
                                        value={formData.educationLevel}
                                        onChange={handleChange}
                                    >
                                        <option value="">Оберіть рівень освіти</option>
                                        <option value="secondary">Середня освіта</option>
                                        <option value="bachelor">Бакалавр</option>
                                        <option value="master">Магістр</option>
                                        <option value="phd">Кандидат наук</option>
                                        <option value="mba">MBA</option>
                                    </select>
                                </div>

                                <h3>Навчальні заклади</h3>
                                {formData.institutions.map((institution, index) => (
                                    <div key={index} className="institution-item">
                                        <div className="form-group">
                                            <label>Назва закладу</label>
                                            <input
                                                type="text"
                                                value={institution.name}
                                                onChange={(e) => handleArrayChange('institutions', index, 'name', e.target.value)}
                                                required
                                            />
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Спеціальність</label>
                                                <input
                                                    type="text"
                                                    value={institution.specialty}
                                                    onChange={(e) => handleArrayChange('institutions', index, 'specialty', e.target.value)}
                                                    required
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Ступінь</label>
                                                <input
                                                    type="text"
                                                    value={institution.degree}
                                                    onChange={(e) => handleArrayChange('institutions', index, 'degree', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Рік початку</label>
                                                <input
                                                    type="number"
                                                    value={institution.startYear}
                                                    onChange={(e) => handleArrayChange('institutions', index, 'startYear', e.target.value)}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Рік закінчення</label>
                                                <input
                                                    type="number"
                                                    value={institution.endYear}
                                                    onChange={(e) => handleArrayChange('institutions', index, 'endYear', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        {index > 0 && (
                                            <button
                                                type="button"
                                                className="remove-btn"
                                                onClick={() => removeArrayItem('institutions', index)}
                                            >
                                                Видалити
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    className="add-btn"
                                    onClick={() => addArrayItem('institutions', {
                                        name: '',
                                        specialty: '',
                                        degree: '',
                                        startYear: '',
                                        endYear: ''
                                    })}
                                >
                                    Додати заклад
                                </button>
                            </section>
                        )}

                        {activeProfileTab === 'experience' && (
                            <section className="form-section">
                                <h2><FontAwesomeIcon icon={faHistory} /> Досвід роботи</h2>

                                {formData.workExperience.map((experience, index) => (
                                    <div key={index} className="experience-item">
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Посада</label>
                                                <input
                                                    type="text"
                                                    value={experience.position}
                                                    onChange={(e) => handleArrayChange('workExperience', index, 'position', e.target.value)}
                                                    required
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Компанія</label>
                                                <input
                                                    type="text"
                                                    value={experience.company}
                                                    onChange={(e) => handleArrayChange('workExperience', index, 'company', e.target.value)}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Дата початку</label>
                                                <input
                                                    type="date"
                                                    value={experience.startDate}
                                                    onChange={(e) => handleArrayChange('workExperience', index, 'startDate', e.target.value)}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Дата закінчення</label>
                                                <input
                                                    type="date"
                                                    value={experience.endDate}
                                                    onChange={(e) => handleArrayChange('workExperience', index, 'endDate', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label>Обов'язки</label>
                                            <textarea
                                                value={experience.responsibilities}
                                                onChange={(e) => handleArrayChange('workExperience', index, 'responsibilities', e.target.value)}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Досягнення</label>
                                            <textarea
                                                value={experience.achievements}
                                                onChange={(e) => handleArrayChange('workExperience', index, 'achievements', e.target.value)}
                                            />
                                        </div>

                                        {index > 0 && (
                                            <button
                                                type="button"
                                                className="remove-btn"
                                                onClick={() => removeArrayItem('workExperience', index)}
                                            >
                                                Видалити
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    className="add-btn"
                                    onClick={() => addArrayItem('workExperience', {
                                        position: '',
                                        company: '',
                                        startDate: '',
                                        endDate: '',
                                        responsibilities: '',
                                        achievements: ''
                                    })}
                                >
                                    Додати місце роботи
                                </button>
                            </section>
                        )}

                        {activeProfileTab === 'skills' && (
                            <section className="form-section">
                                <h2><FontAwesomeIcon icon={faLanguage} /> Навички</h2>

                                <div className="form-group">
                                    <label>Технічні навички</label>
                                    <p className="hint">Введіть навички через кому (наприклад: JavaScript, React, Node.js)</p>
                                    <textarea
                                        value={formData.technicalSkills.join(', ')}
                                        onChange={(e) => {
                                            const skills = e.target.value.split(',').map(skill => skill.trim());
                                            setFormData(prev => ({
                                                ...prev,
                                                technicalSkills: skills
                                            }));
                                        }}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>М'які навички</label>
                                    <p className="hint">Введіть навички через кому (наприклад: Комунікабельність, Лідерство)</p>
                                    <textarea
                                        value={formData.softSkills.join(', ')}
                                        onChange={(e) => {
                                            const skills = e.target.value.split(',').map(skill => skill.trim());
                                            setFormData(prev => ({
                                                ...prev,
                                                softSkills: skills
                                            }));
                                        }}
                                    />
                                </div>

                                <h3>Мови</h3>
                                {formData.languages.map((language, index) => (
                                    <div key={index} className="language-item">
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Мова</label>
                                                <input
                                                    type="text"
                                                    value={language.name}
                                                    onChange={(e) => handleArrayChange('languages', index, 'name', e.target.value)}
                                                    required
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Рівень</label>
                                                <select
                                                    value={language.level}
                                                    onChange={(e) => handleArrayChange('languages', index, 'level', e.target.value)}
                                                >
                                                    <option value="">Оберіть рівень</option>
                                                    <option value="beginner">Початковий</option>
                                                    <option value="intermediate">Середній</option>
                                                    <option value="advanced">Просунутий</option>
                                                    <option value="native">Рідна</option>
                                                </select>
                                            </div>

                                            <div className="form-group">
                                                <label className="checkbox-label">
                                                    <input
                                                        type="checkbox"
                                                        checked={language.certificate}
                                                        onChange={(e) => handleArrayChange('languages', index, 'certificate', e.target.checked)}
                                                    />
                                                    Сертифікат
                                                </label>
                                            </div>
                                        </div>

                                        {index > 0 && (
                                            <button
                                                type="button"
                                                className="remove-btn"
                                                onClick={() => removeArrayItem('languages', index)}
                                            >
                                                Видалити
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    className="add-btn"
                                    onClick={() => addArrayItem('languages', {
                                        name: '',
                                        level: '',
                                        certificate: false
                                    })}
                                >
                                    Додати мову
                                </button>
                            </section>
                        )}

                        {activeProfileTab === 'additional' && (
                            <section className="form-section">
                                <h2><FontAwesomeIcon icon={faCertificate} /> Додаткова інформація</h2>

                                <div className="form-group">
                                    <label>Сертифікати</label>
                                    <div className="file-upload-container">
                                        <input
                                            type="file"
                                            id="certificates"
                                            multiple
                                            onChange={(e) => {
                                                const files = Array.from(e.target.files);
                                                setFormData(prev => ({
                                                    ...prev,
                                                    certificates: [...prev.certificates, ...files.map(file => file.name)]
                                                }));
                                            }}
                                        />
                                        <label htmlFor="certificates" className="upload-btn">
                                            <FontAwesomeIcon icon={faFileUpload} /> Завантажити сертифікати
                                        </label>
                                    </div>

                                    {formData.certificates.length > 0 && (
                                        <div className="uploaded-files">
                                            <h4>Завантажені файли:</h4>
                                            <ul>
                                                {formData.certificates.map((file, index) => (
                                                    <li key={index}>
                                                        {file}
                                                        <button
                                                            type="button"
                                                            className="remove-file-btn"
                                                            onClick={() => {
                                                                const newFiles = [...formData.certificates];
                                                                newFiles.splice(index, 1);
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    certificates: newFiles
                                                                }));
                                                            }}
                                                        >
                                                            ×
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Портфоліо</label>
                                    <p className="hint">Посилання на ваші роботи (GitHub, Behance тощо)</p>
                                    <textarea
                                        value={formData.portfolioLinks.join('\n')}
                                        onChange={(e) => {
                                            const links = e.target.value.split('\n').filter(link => link.trim() !== '');
                                            setFormData(prev => ({
                                                ...prev,
                                                portfolioLinks: links
                                            }));
                                        }}
                                        placeholder="https://github.com/yourusername\nhttps://behance.net/yourprofile"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Публікації</label>
                                    <textarea
                                        name="publications"
                                        value={formData.publications}
                                        onChange={handleChange}
                                        placeholder="Ваші статті, дослідження, публікації"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Хобі</label>
                                    <textarea
                                        name="hobbies"
                                        value={formData.hobbies}
                                        onChange={handleChange}
                                        placeholder="Ваші захоплення (необов'язково)"
                                    />
                                </div>
                            </section>
                        )}

                        <div className="form-actions">
                            <button type="submit" className="save-btn">Зберегти зміни</button>
                            <Link to="/profile" className="cancel-btn">Скасувати</Link>
                        </div>
                    </form>
                )}

                {activeMainTab === 'resumes' && (
                    <div className="resume-main">
                        <div className="resume-header-container">
                            <h1>Мої резюме</h1>
                            <div className="create-dropdown">
                                <button
                                    className="create-btn"
                                    onClick={() => setShowDropdown(!showDropdown)}
                                >
                                    <FontAwesomeIcon icon={faPlus} /> Створити
                                </button>
                                {showDropdown && (
                                    <div className="dropdown-content">
                                        <a href="#" onClick={(e) => {
                                            e.preventDefault();
                                            setShowNewResumeModal(true);
                                            setShowDropdown(false);
                                        }}>
                                            Нове резюме
                                        </a>
                                        <a href="#" onClick={(e) => {
                                            e.preventDefault();
                                            setShowUploadModal(true);
                                            setShowDropdown(false);
                                        }}>
                                            Резюме з файлу
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="resume-container">
                            {resumes.length === 0 ? (
                                <div className="empty-resumes">
                                    <FontAwesomeIcon icon={faBriefcase} size="3x" />
                                    <h3>У вас ще немає резюме</h3>
                                    <p>Створіть своє перше резюме, щоб почати пошук роботи</p>
                                    <button
                                        className="create-btn"
                                        onClick={() => setShowNewResumeModal(true)}
                                    >
                                        <FontAwesomeIcon icon={faPlus} /> Створити резюме
                                    </button>
                                </div>
                            ) : (
                                resumes.map(resume => (
                                    <div key={resume.id} className="resume-card">
                                        <div className="resume-header">
                                            <h2>{professionMapping[resume.profession] || resume.profession}</h2>
                                            <span className="status-badge">
                        {new Date(resume.lastUpdated).toLocaleDateString()}
                    </span>
                                        </div>

                                        <div className="resume-content">
                                            <div className="resume-section">
                                                <h4>Навички</h4>
                                                <p>{resume.skills || 'Не вказано'}</p>
                                            </div>

                                            <div className="resume-section">
                                                <h4>Стаж</h4>
                                                <p>{resume.experience ? `${resume.experience} років` : 'Не вказано'}</p>
                                            </div>

                                            {expandedResume === resume.id && (
                                                <>
                                                    <div className="resume-section">
                                                        <h4>Освіта</h4>
                                                        <p>{resume.education || 'Не вказано'}</p>
                                                    </div>

                                                    <div className="resume-section">
                                                        <h4>Мови</h4>
                                                        <p>{resume.languages || 'Не вказано'}</p>
                                                    </div>

                                                    <div className="resume-section">
                                                        <h4>Проекти</h4>
                                                        <p>{resume.projects || 'Не вказано'}</p>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <div className="resume-actions">
                                            <button
                                                className="toggle-details-btn"
                                                onClick={() => toggleResumeDetails(resume.id)}
                                            >
                                                {expandedResume === resume.id ? (
                                                    <FontAwesomeIcon icon={faEyeSlash} />
                                                ) : (
                                                    <FontAwesomeIcon icon={faEye} />
                                                )}
                                                {expandedResume === resume.id ? 'Менше' : 'Більше'}
                                            </button>

                                            <button
                                                className="delete-btn"
                                                onClick={() => deleteResume(resume.id)}
                                            >
                                                <FontAwesomeIcon icon={faTrashAlt} /> Видалити
                                            </button>

                                            <button
                                                className="search-jobs-btn"
                                                onClick={() => searchJobsByResume(resume)}
                                            >
                                                <FontAwesomeIcon icon={faSearch} /> Пошук вакансій
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Модальне вікно для нового резюме */}
                        {showNewResumeModal && (
                            <div className="modal">
                                <div className="modal-content">
                                    <span className="close-btn" onClick={() => setShowNewResumeModal(false)}>
                                        &times;
                                    </span>
                                    <h2>Створити нове резюме</h2>
                                    <form onSubmit={handleResumeSubmit}>
                                        <div className="form-group">
                                            <label>Професія:</label>
                                            <select
                                                name="profession"
                                                value={resumeFormData.profession}
                                                onChange={handleResumeInputChange}
                                                required
                                            >
                                                <option value="developer">Розробник</option>
                                                <option value="designer">Дизайнер</option>
                                                <option value="manager">Менеджер</option>
                                                <option value="analyst">Аналітик</option>
                                                <option value="marketing">Маркетинг</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>Стаж (роки):</label>
                                            <input
                                                type="number"
                                                name="experience"
                                                value={resumeFormData.experience}
                                                onChange={handleResumeInputChange}
                                                required
                                                min="0"
                                                max="50"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Навички:</label>
                                            <textarea
                                                name="skills"
                                                value={resumeFormData.skills}
                                                onChange={handleResumeInputChange}
                                                required
                                                placeholder="Наприклад: JavaScript, React, HTML/CSS"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Освіта:</label>
                                            <textarea
                                                name="education"
                                                value={resumeFormData.education}
                                                onChange={handleResumeInputChange}
                                                placeholder="Наприклад: Національний університет, Комп'ютерні науки"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Мови:</label>
                                            <textarea
                                                name="languages"
                                                value={resumeFormData.languages}
                                                onChange={handleResumeInputChange}
                                                placeholder="Введіть мови, якими ви володієте"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Проекти:</label>
                                            <textarea
                                                name="projects"
                                                value={resumeFormData.projects}
                                                onChange={handleResumeInputChange}
                                                placeholder="Опишіть ваші ключові проекти"
                                            />
                                        </div>

                                        <div className="form-actions">
                                            <button type="button" className="cancel-btn" onClick={() => setShowNewResumeModal(false)}>
                                                Скасувати
                                            </button>
                                            <button type="submit" className="save-btn">
                                                Зберегти резюме
                                            </button>
                                        </div>

                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Модальне вікно для завантаження резюме з файлу */}
                        {showUploadModal && (
                            <div className="modal">
                                <div className="modal-content">
                                    <span className="close-btn" onClick={() => setShowUploadModal(false)}>
                                        &times;
                                    </span>
                                    <h2>Завантажити резюме з файлу</h2>
                                    <input
                                        type="file"
                                        id="resumeFile"
                                        name="resumeFile"
                                        accept=".pdf,.docx"
                                        onChange={handleFileChange}
                                        required
                                    />
                                    <button className="update-btn" onClick={handleUpload}>Завантажити</button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeMainTab === 'history' && (
                    <div className="history-page">
                        <div className="history-header">
                            <h1><FontAwesomeIcon icon={faHistory} /> Історія вакансій</h1>
                            <div className="search-container">
                                <FontAwesomeIcon icon={faSearch} className="search-icon" />
                                <input
                                    type="text"
                                    placeholder="Пошук в історії..."
                                    value={historySearchTerm}
                                    onChange={(e) => setHistorySearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {filteredHistory.length === 0 ? (
                            <div className="empty-state">
                                <img src="https://cdn-icons-png.flaticon.com/512/4076/4076472.png" alt="No history" />
                                <h3>Історія переглядів порожня</h3>
                                <p>Переглянуті вакансії з'являтимуться тут</p>
                                <Link to="/vacancies" className="explore-btn">Перейти до вакансій</Link>
                            </div>
                        ) : (
                            <div className="history-container">
                                {filteredHistory.map(job => (
                                    <div key={job.id} className={`job-card ${job.status}`}>
                                        <div className="job-info">
                                            <h2>{job.position}</h2>
                                            <p className="company">{job.company}</p>
                                            <div className="job-meta">
                                                <span><FontAwesomeIcon icon={faClock} /> {new Date(job.viewDate).toLocaleDateString()}</span>
                                                <span>💵 {job.salary}</span>
                                                <span>📍 {job.location}</span>
                                            </div>
                                        </div>
                                        <div className="job-status">
                                            {appliedJobs[job.jobId] ? (
                                                // Якщо заявка подана - показуємо бейдж і кнопку відкликання
                                                <div className="applied-container" style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-start' }}>
                                                    <div className="applied-badge" style={{ color: 'green', fontWeight: 'bold' }}>
                                                        <FontAwesomeIcon icon={faCheckCircle} /> Подано
                                                    </div>
                                                    <button
                                                        className="cancel-application-btn"
                                                        onClick={() => cancelApplication(job.jobId)}
                                                        title="Відкликати заявку"
                                                        style={{
                                                            backgroundColor: '#ff4444',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '6px',
                                                            padding: '10px 10px',
                                                            cursor: 'pointer',
                                                            fontSize: '1.0rem'
                                                        }}
                                                    >
                                                        <FontAwesomeIcon icon={faTimesCircle} /> Відкликати
                                                    </button>
                                                </div>
                                            ) : (
                                                // Якщо заявка не подана - показуємо кнопку "Подати"
                                                <button className="apply-btn" onClick={() => handleApply(job)}>
                                                    Подати заяву
                                                </button>
                                            )}
                                            <Link to={`/vacancies/${job.jobId}`} className="details-link">Деталі</Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeMainTab === 'favorites' && (
                    <div className="favorites-page">
                        <div className="favorites-header">
                            <h1><FontAwesomeIcon icon={faBookmark} /> Обрані статті</h1>
                            <div className="search-container">
                                <FontAwesomeIcon icon={faSearch} className="search-icon" />
                                <input
                                    type="text"
                                    placeholder="Пошук серед обраного..."
                                    value={favoritesSearchTerm}
                                    onChange={(e) => setFavoritesSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {favorites.length === 0 ? (
                            <div className="empty-state">
                                <img src="https://cdn-icons-png.flaticon.com/512/4076/4076478.png" alt="No favorites" />
                                <h3>Немає обраних статей</h3>
                                <p>Знайдіть цікаві статті та додавайте їх сюди для зручного доступу</p>
                                <Link to="/" className="explore-btn">Перейти до статей</Link>
                            </div>
                        ) : (
                            <div className="articles-grid">
                                {articles
                                    .filter(article => favorites.includes(article.id))
                                    .filter(article =>
                                        article.title.toLowerCase().includes(favoritesSearchTerm.toLowerCase()) ||
                                        article.description.toLowerCase().includes(favoritesSearchTerm.toLowerCase())
                                    )
                                    .map(article => (
                                        <div key={article.id} className="article-card">
                                            <Link to={`/article/${article.id}`}>
                                                <img src={article.image} alt={article.title} />
                                                <h3>{article.title}</h3>
                                                <p>{article.description}</p>
                                            </Link>
                                            <button
                                                className="remove-favorite-btn"
                                                onClick={() => {
                                                    const updatedFavorites = favorites.filter(id => id !== article.id);
                                                    setFavorites(updatedFavorites);
                                                    alert('Статтю видалено з обраного');
                                                }}
                                            >
                                                <FontAwesomeIcon icon={faTrashAlt} /> Видалити
                                            </button>
                                        </div>
                                    ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfilePage;