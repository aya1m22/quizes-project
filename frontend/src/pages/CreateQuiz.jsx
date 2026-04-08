import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizzesApi, categoriesApi } from '../services/api';

export function CreateQuiz() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    difficulty: 'medium',
    timePerQuestion: 30,
    categoryId: '',
    questions: [
      { text: '', type: 'multiple_choice', answers: [
        { text: '', isCorrect: true },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
      ] }
    ]
  });

  useEffect(() => {
    categoriesApi.getAll().then(setCategories);
  }, []);

  const handleQuizChange = (e) => {
    const value = e.target.type === 'number' ? parseInt(e.target.value) : e.target.value;
    setQuizData({ ...quizData, [e.target.name]: value });
  };

  const handleQuestionChange = (qIndex, field, value) => {
    const newQuestions = [...quizData.questions];
    newQuestions[qIndex][field] = value;
    setQuizData({ ...quizData, questions: newQuestions });
  };

  const handleAnswerChange = (qIndex, aIndex, field, value) => {
    const newQuestions = [...quizData.questions];
    
    // If setting a correct answer, uncheck others for multiple choice
    if (field === 'isCorrect' && value === true) {
      newQuestions[qIndex].answers.forEach((a, i) => a.isCorrect = (i === aIndex));
    } else {
      newQuestions[qIndex].answers[aIndex][field] = value;
    }
    
    setQuizData({ ...quizData, questions: newQuestions });
  };

  const addQuestion = () => {
    setQuizData({
      ...quizData,
      questions: [
        ...quizData.questions,
        { text: '', type: 'multiple_choice', answers: [
          { text: '', isCorrect: true },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
          { text: '', isCorrect: false },
        ] }
      ]
    });
  };

  const removeQuestion = (qIndex) => {
    if (quizData.questions.length <= 1) return;
    const newQuestions = quizData.questions.filter((_, i) => i !== qIndex);
    setQuizData({ ...quizData, questions: newQuestions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await quizzesApi.create(quizData);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to create quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '800px' }}>
      <h1 className="title">Create a New Quiz</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--primary)' }}>Quiz Details</h2>
          
          <div className="input-group">
            <label className="input-label">Title</label>
            <input type="text" name="title" className="input-field" value={quizData.title} onChange={handleQuizChange} required minLength={3} placeholder="E.g., Intro to JavaScript" />
          </div>
          
          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea name="description" className="input-field" value={quizData.description} onChange={handleQuizChange} required minLength={10} rows="3" placeholder="What is this quiz about?"></textarea>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Category</label>
              <select name="categoryId" className="input-field" value={quizData.categoryId} onChange={handleQuizChange} required>
                <option value="" disabled>Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
            
            <div className="input-group">
              <label className="input-label">Difficulty</label>
              <select name="difficulty" className="input-field" value={quizData.difficulty} onChange={handleQuizChange}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            
            <div className="input-group">
              <label className="input-label">Seconds Per Question</label>
              <input type="number" name="timePerQuestion" className="input-field" value={quizData.timePerQuestion} onChange={handleQuizChange} min={10} max={120} />
            </div>
          </div>
        </div>

        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Questions</h2>
        
        {quizData.questions.map((q, qIndex) => (
          <div key={qIndex} className="glass-panel" style={{ padding: '2rem', marginBottom: '1.5rem', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '1.5rem', right: '2rem', display: 'flex', gap: '1rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Question {qIndex + 1}</span>
              {quizData.questions.length > 1 && (
                <button type="button" onClick={() => removeQuestion(qIndex)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>Delete</button>
              )}
            </div>
            
            <div className="input-group" style={{ marginTop: '1rem' }}>
              <label className="input-label">Question Text</label>
              <input type="text" className="input-field" value={q.text} onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)} required minLength={3} placeholder="What is..." />
            </div>
            
            <label className="input-label" style={{ marginTop: '1.5rem' }}>Answers (Select the correct one)</label>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {q.answers.map((a, aIndex) => (
                <div key={aIndex} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input 
                    type="radio" 
                    name={`correct-${qIndex}`} 
                    checked={a.isCorrect} 
                    onChange={() => handleAnswerChange(qIndex, aIndex, 'isCorrect', true)}
                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                  />
                  <input 
                    type="text" 
                    className="input-field" 
                    style={{ marginBottom: 0, borderColor: a.isCorrect ? 'var(--success)' : 'var(--glass-border)' }}
                    value={a.text} 
                    onChange={(e) => handleAnswerChange(qIndex, aIndex, 'text', e.target.value)} 
                    required 
                    placeholder={`Answer option ${aIndex + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
        
        <button type="button" onClick={addQuestion} className="btn btn-secondary" style={{ width: '100%', marginBottom: '2rem', padding: '1rem', borderStyle: 'dashed' }}>
          + Add Another Question
        </button>
        
        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} disabled={isSubmitting || quizData.categoryId === ''}>
          {isSubmitting ? 'Publishing...' : 'Publish Quiz'}
        </button>
      </form>
    </div>
  );
}
