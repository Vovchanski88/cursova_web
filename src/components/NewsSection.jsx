import React from 'react';
import '../styles/NewsSection.css';

function NewsSection() {
    const news = [
        {
            title: 'Понад 5 млн доларів на рік: як компанії втрачають гроші через перевтому працівників',
            description: 'Вигорання працівників часто сприймається як модний термін у корпоративному середовищі.',
            image: 'https://i.work.ua/img/00009145_s.png',
            url: 'https://www.work.ua/news/ukraine/3010/'
        },
        {
            title: 'Військові можуть безкоштовно пройти онлайн-курс з гендерної рівності',
            description: 'Навчальний курс створено, щоб надати необхідні знання для слухачів та слухачок...',
            image: 'https://i.work.ua/img/00009229_s.png',
            url: 'https://www.work.ua/news/ukraine/3055/'
        }
    ];

    return (
        <section className="newsSection">
            <h2>Новини</h2>
            <div className="newsGrid">
                {news.map((item, index) => (
                    <article key={index} className="newsCard">
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                            <img src={item.image} alt={item.title} className="newsImage" />
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </a>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default NewsSection;