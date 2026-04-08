import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { quizzesApi, gameApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function QuizPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await quizzesApi.getById(id);
        setQuiz(data);
        setTimeLeft(data.timePerQuestion || 30);
        setStartTime(Date.now());
      } catch (e) {
        console.error(e);
        navigate('/browse');
      }
    };
    fetchQuiz();
  }, [id, navigate]);

  useEffect(() => {
    if (!quiz || isSubmitting || results) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleNextQuestion();
          return quiz.timePerQuestion || 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, currentQuestionIndex, isSubmitting, results]);

  const handleAnswerSelect = (answerId) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = {
      questionId: quiz.questions[currentQuestionIndex].id,
      answerId
    };
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(quiz.timePerQuestion || 30);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    
    // Filter out unanswered questions
    const finalAnswers = selectedAnswers.filter(a => a !== undefined);

    try {
      const result = await gameApi.submit({
        quizId: quiz.id,
        answers: finalAnswers,
        timeTaken
      });
      setResults(result);
      await refreshUser(); // Update XP in nav
    } catch (e) {
      console.error(e);
      alert('Failed to submit quiz');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!quiz) return <div className="container" style={{ textAlign: 'center', marginTop: '5rem' }}>Loading Quiz...</div>;

  if (results) {
    return (
      <div className="container animate-fade-in" style={{ maxWidth: '800px', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '3rem', marginTop: '2rem' }}>
          <h1 className="title" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Good Job!</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>You completed {quiz.title}</p>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '3rem' }}>
            <div>
              <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{results.score}%</div>
              <div style={{ color: 'var(--text-muted)' }}>Score</div>
            </div>
            <div>
              <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: 'var(--success)' }}>+{results.xpEarned}</div>
              <div style={{ color: 'var(--text-muted)' }}>XP Earned</div>
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={() => navigate('/browse')}>Browse Quizzes</button>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isAnswerSelected = selectedAnswers[currentQuestionIndex] !== undefined;
  const progress = ((currentQuestionIndex) / quiz.questions.length) * 100;

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>{quiz.title}</h2>
        <div style={{ background: timeLeft <= 5 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.1)', color: timeLeft <= 5 ? 'var(--danger)' : 'white', padding: '0.5rem 1rem', borderRadius: '20px', fontWeight: 'bold', transition: 'all 0.3s' }}>
          00:{timeLeft.toString().padStart(2, '0')}
        </div>
      </div>

      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', marginBottom: '2rem', overflow: 'hidden' }}>
        <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', transition: 'width 0.3s ease' }}></div>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem', marginBottom: '1.5rem' }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
          Question {currentQuestionIndex + 1} of {quiz.questions.length}
        </div>
        <h3 style={{ fontSize: '1.8rem', marginBottom: '2rem', lineHeight: '1.4' }}>{currentQuestion.text}</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {currentQuestion.answers.map((answer) => {
            const isSelected = selectedAnswers[currentQuestionIndex]?.answerId === answer.id;
            return (
              <button
                key={answer.id}
                onClick={() => handleAnswerSelect(answer.id)}
                style={{
                  padding: '1.2rem',
                  borderRadius: '12px',
                  border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--glass-border)'}`,
                  background: isSelected ? 'rgba(139, 92, 246, 0.1)' : 'var(--bg-input)',
                  color: 'white',
                  fontSize: '1.1rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--text-muted)'}`, marginRight: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {isSelected && <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)' }}></div>}
                </div>
                {answer.text}
              </button>
            )
          })}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          className="btn btn-primary" 
          style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
          onClick={handleNextQuestion}
          disabled={!isAnswerSelected}
        >
          {currentQuestionIndex === quiz.questions.length - 1 ? 'Submit Results' : 'Next Question ➔'}
        </button>
      </div>
    </div>
  );
}
