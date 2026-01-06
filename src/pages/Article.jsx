import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import '../styles/article.css';
import { articles } from '../components/articlesData'; // Перевірте правильність шляху
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    deleteDoc,
    doc,
    setDoc,
    onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../components/firebase'; // Перевірте шлях до firebase.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeart as faHeartSolid, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';

const Article = () => {
    const { id } = useParams();
    const [likes, setLikes] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [article, setArticle] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        // Завантаження статичних даних статті
        const foundArticle = articles.find(a => a.id === id);
        setArticle(foundArticle);

        // 1. Слухаємо коментарі в реальному часі
        const commentsRef = collection(db, "comments");
        const qComments = query(commentsRef, where("articleId", "==", id));

        const unsubscribeComments = onSnapshot(qComments, (snapshot) => {
            const commentsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            // Сортуємо: найновіші зверху
            setComments(commentsData.sort((a, b) => b.timestamp - a.timestamp));
        });

        // 2. Слухаємо кількість лайків в реальному часі
        const unsubscribeLikes = onSnapshot(doc(db, "articleLikes", id), (docSnapshot) => {
            if (docSnapshot.exists()) {
                setLikes(docSnapshot.data().count || 0);
            } else {
                setLikes(0);
            }
        });

        // 3. Перевірка авторизації
        const unsubscribeAuth = auth.onAuthStateChanged(user => {
            setCurrentUser(user);
            if (user) {
                checkIfLiked(user.uid);
            }
        });

        return () => {
            unsubscribeComments();
            unsubscribeLikes();
            unsubscribeAuth();
        };
    }, [id]);

    // Перевірка, чи лайкнув уже цей користувач
    const checkIfLiked = async (userId) => {
        try {
            const q = query(
                collection(db, "userLikes"),
                where("userId", "==", userId),
                where("articleId", "==", id)
            );
            const querySnapshot = await getDocs(q);
            setIsLiked(!querySnapshot.empty);
        } catch (error) {
            console.error("Помилка перевірки лайка:", error);
        }
    };

    // Обробка кліку по лайку
    const handleLike = async () => {
        if (!currentUser) {
            alert("Будь ласка, увійдіть, щоб оцінити статтю");
            return;
        }

        try {
            const likeRef = doc(db, "articleLikes", id);
            const userLikesRef = collection(db, "userLikes");
            const q = query(userLikesRef, where("userId", "==", currentUser.uid), where("articleId", "==", id));
            const querySnapshot = await getDocs(q);

            if (isLiked) {
                // Видаляємо лайк
                if (!querySnapshot.empty) {
                    await deleteDoc(querySnapshot.docs[0].ref);
                }
                // Оновлюємо лічильник (запобігаємо від'ємним числам)
                await setDoc(likeRef, { count: Math.max(0, likes - 1) }, { merge: true });
                setIsLiked(false);
            } else {
                // Додаємо лайк
                await addDoc(userLikesRef, {
                    userId: currentUser.uid,
                    articleId: id
                });
                await setDoc(likeRef, { count: likes + 1 }, { merge: true });
                setIsLiked(true);
            }
        } catch (error) {
            console.error("Помилка при зміні лайка:", error);
            alert("Не вдалося змінити лайк. Перевірте консоль.");
        }
    };

    // Додавання коментаря
    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!currentUser) {
            alert('Увійдіть, щоб залишити коментар');
            return;
        }
        if (!newComment.trim()) return;

        try {
            await addDoc(collection(db, "comments"), {
                articleId: id,
                userId: currentUser.uid,
                userName: currentUser.displayName || currentUser.email.split('@')[0], // Ім'я або частина email
                text: newComment,
                timestamp: Date.now()
            });
            setNewComment('');
        } catch (error) {
            console.error("Помилка додавання коментаря:", error);
            alert("Помилка при додаванні коментаря");
        }
    };

    // Видалення коментаря
    const deleteComment = async (commentId) => {
        if (!window.confirm("Ви впевнені, що хочете видалити цей коментар?")) return;

        try {
            await deleteDoc(doc(db, "comments", commentId));
        } catch (error) {
            console.error("Помилка видалення:", error);
            alert("Ви можете видаляти тільки власні коментарі.");
        }
    };

    if (!article) return <div className="container">Завантаження статті...</div>;

    return (
        <div className="container article-container">
            <h1>{article.title}</h1>
            <img src={article.image} alt={article.title} className="article-image" />
            <div className="article-content">
                <p>{article.content || article.description}</p>
                {/* Якщо в articlesData немає поля content, використовуємо description */}
            </div>

            <section className="interaction-section">
                <button
                    onClick={handleLike}
                    className={`like-btn ${isLiked ? 'active' : ''}`}
                    title={isLiked ? "Прибрати лайк" : "Поставити лайк"}
                >
                    <FontAwesomeIcon
                        icon={isLiked ? faHeartSolid : faHeartRegular}
                        color={isLiked ? "#e74c3c" : "currentColor"}
                    />
                    <span> {likes}</span>
                </button>
            </section>

            <section className="comments-section">
                <h3>Коментарі ({comments.length})</h3>

                {currentUser ? (
                    <form className="comment-form" onSubmit={handleCommentSubmit}>
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Напишіть свій коментар..."
                            rows="3"
                            required
                        />
                        <button type="submit">Надіслати</button>
                    </form>
                ) : (
                    <p className="auth-prompt">Будь ласка, увійдіть, щоб залишати коментарі.</p>
                )}

                <div className="comments-list">
                    {comments.map((comment) => (
                        <div key={comment.id} className="comment-item">
                            <div className="comment-header">
                                <strong>{comment.userName}</strong>
                                <span className="comment-date">
                                    {new Date(comment.timestamp).toLocaleString()}
                                </span>
                            </div>
                            <p className="comment-text">{comment.text}</p>

                            {currentUser && currentUser.uid === comment.userId && (
                                <button
                                    className="delete-comment-btn"
                                    onClick={() => deleteComment(comment.id)}
                                    title="Видалити коментар"
                                >
                                    <FontAwesomeIcon icon={faTrashAlt} /> Видалити
                                </button>
                            )}
                        </div>
                    ))}
                    {comments.length === 0 && <p>Поки немає коментарів. Будьте першим!</p>}
                </div>
            </section>
        </div>
    );
};

export default Article;