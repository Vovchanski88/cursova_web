import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/articles.css';
import { articles } from './articlesData';

function ArticlesSection() {
    return (
        <section className="articles-section">
            <h2>Статті</h2>
            <div className="articlesGrid">
                {articles.map(article => (
                    <article key={article.id} className="articleCard">
                        <Link to={`/article/${article.id}`} className="articleCard">
                            <img src={article.image} alt={article.title} className="articleImage" />
                            <h3>{article.title}</h3>
                            <p>{article.description}</p>
                        </Link>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default ArticlesSection;