import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/CompaniesSection.css';

function CompaniesSection() {
    const companies = [
        { name: 'SoftServe', logo: 'https://info.softserveinc.com/hubfs/logo/softserve-logo-big.png' },
        { name: 'Luxoft', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/36/LUXOFT_DXC_logo.svg' },
        { name: 'Miratech', logo: 'https://chamber.ua/wp-content/uploads/2020/01/miratech.png' },
        { name: 'DataArt', logo: 'https://mostlovedworkplace.com/wp-content/uploads/2023/02/2_DataArt%20-%20Logo.png' },
        { name: 'Intellias', logo: 'https://d17ocfn2f5o4rl.cloudfront.net/wp-content/uploads/2024/03/Momentum-release_SM-1.png' }
    ];

    return (
        <section className="companies-section">
            <h2>Популярні компанії</h2>
            <div className="companies">
                {companies.map((company, index) => (
                    <Link
                        key={index}
                        to={`/vacancies?company=${company.name}`}
                        className="companies-link"
                    >
                        <img
                            src={company.logo}
                            alt={company.name}
                            className="companies-logo"
                        />
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default CompaniesSection;