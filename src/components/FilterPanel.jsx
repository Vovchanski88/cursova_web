import React, {useEffect, useState} from "react";
import '../styles/search.css';

const FilterPanel = ({ filters, positions = [], cities, onFilterChange, onSortChange, initialCompany }) => {
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        // Якщо є початкова компанія, відкриваємо фільтри
        if (initialCompany) {
            setShowFilters(true);
            onFilterChange("company", initialCompany);
        }
    }, [initialCompany, onFilterChange]);

    const toggleFilters = () => {
        setShowFilters(!showFilters);
    };

    return (
        <div className="filters-container">
            <div className="filters-header">
                <label htmlFor="sort-filter">Сортувати за:</label>
                <select
                    id="sort-filter"
                    onChange={e => onSortChange(e.target.value)}
                >
                    <option value="salary">Зарплатою</option>
                    <option value="date">Датою публікації</option>
                </select>

                <button
                    className={`filter-toggle ${showFilters ? 'active' : ''}`}
                    onClick={toggleFilters}
                >
                    {showFilters ? '×' : '⚙️'} Фільтри
                </button>
            </div>

            {showFilters && (
                <div className="filters-dropdown">
                    <div className="filter-group">
                        <h4>Зарплата ($)</h4>
                        <div className="salary-range">
                            <input
                                type="number"
                                placeholder="Від"
                                value={filters.salaryMin}
                                onChange={e => onFilterChange("salaryMin", e.target.value)}
                            />
                            <span>-</span>
                            <input
                                type="number"
                                placeholder="До"
                                value={filters.salaryMax}
                                onChange={e => onFilterChange("salaryMax", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-group">
                        <h4>Місто</h4>
                        <select
                            value={filters.city}
                            onChange={e => onFilterChange("city", e.target.value)}
                        >
                            <option value="all">Усі міста</option>
                            <option value="Київ">Київ</option>
                            <option value="Львів">Львів</option>
                            <option value="Одеса">Одеса</option>
                            <option value="Харків">Харків</option>
                            <option value="Дніпро">Дніпро</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <h4>Компанія</h4>
                        <select
                            value={filters.company}
                            onChange={e => onFilterChange("company", e.target.value)}
                        >
                            <option value="all">Усі компанії</option>
                            <option value="SoftServe">SoftServe</option>
                            <option value="Luxoft">Luxoft</option>
                            <option value="Miratech">Miratech</option>
                            <option value="DataArt">DataArt</option>
                            <option value="Intellias">Intellias</option>
                        </select>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilterPanel;