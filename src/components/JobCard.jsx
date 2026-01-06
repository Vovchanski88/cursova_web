import React from "react";
import {Link} from 'react-router-dom';
import '../styles/jobs.css';

const JobCard = ({ job, onApply, isApplied }) => {
    return (
        <article className="job-card">
            <img src={job.logo} alt={job.company} className="company-logo" />
            <h3><Link to={`/vacancies/${job.id}`}>{job.position}</Link></h3>
            <p>Компанія: {job.company}</p>
            <p>Місто: {job.city}</p>
            <p>Вимоги: {job.requirements}</p>
            <p className="salary">Зарплата: ${job.salary}</p>
            <p className="date">Дата публікації: {job.date}</p>
            {isApplied ? (
                <button disabled className="applied-btn">
                    Заявку подано
                </button>
            ) : (
                <button onClick={() => onApply(job)} className="apply-btn">
                    Подати заяву
                </button>
            )}
        </article>
    );
};

export default JobCard;