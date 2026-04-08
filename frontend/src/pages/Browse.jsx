import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { quizzesApi, categoriesApi } from '../services/api';

export function Browse() {
  const [quizzes, setQuizzes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ categoryId: '', difficulty: '', search: '' });

  useEffect(() => {
    const fetchInit = async () => {
      try {
        const [cats, qz] = await Promise.all([
          categoriesApi.getAll(),
          quizzesApi.getAll()
        ]);
        setCategories(cats);
        setQuizzes(qz);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchInit();
  }, []);

  const handleFilterChange = (e) => {
    const newFilters = { ...filters, [e.target.name]: e.target.value };
    setFilters(newFilters);
    fetchFilteredQuizzes(newFilters);
  };

  const fetchFilteredQuizzes = async (filterData) => {
    setLoading(true);
    try {
      const qz = await quizzesApi.getAll(filterData);
      setQuizzes(qz);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in">
      <h1 className="title">Browse Quizzes</h1>
      
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <input 
          type="text" 
          name="search"
          placeholder="Search quizzes..." 
          className="input-field" 
          style={{ flex: '1', minWidth: '200px', marginBottom: 0 }}
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select name="categoryId" className="input-field" style={{ width: 'auto', marginBottom: 0 }} value={filters.categoryId} onChange={handleFilterChange}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
        <select name="difficulty" className="input-field" style={{ width: 'auto', marginBottom: 0 }} value={filters.difficulty} onChange={handleFilterChange}>
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {loading ? (
        <div>Loading quizzes...</div>
      ) : (
        <div className="grid">
          {quizzes.map((quiz) => (
            <div key={quiz.id} className="quiz-card glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <span style={{ background: quiz.category?.color || '#333', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', color: 'white' }}>
                  {quiz.category?.icon} {quiz.category?.name}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {quiz.difficulty.toUpperCase()}
                </span>
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{quiz.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {quiz.description}
              </p>
              
              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {quiz.questionsCount} Questions • {Math.round(quiz.averageRating || 0)}/5 ⭐
                </div>
                <Link to={`/play/${quiz.id}`} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Play</Link>
              </div>
            </div>
          ))}
          {quizzes.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No quizzes found matching your criteria.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
