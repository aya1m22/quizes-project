// Native fetch is available globally

const baseUrl = 'http://localhost:3000/api';

const quizzes = [
  {
    title: "Web Development Fundamentals",
    description: "Test your knowledge of core web development concepts, including HTML, CSS, and basic JavaScript principles.",
    difficulty: "medium",
    timePerQuestion: 25,
    categoryId: 3, // Programming
    questions: [
      {
        text: "What does HTML stand for?",
        type: "multiple_choice",
        answers: [
          { text: "Hyper Text Markup Language", isCorrect: true },
          { text: "High Tech Modern Language", isCorrect: false },
          { text: "Hyper Transfer Markup Language", isCorrect: false },
          { text: "Home Tool Markup Language", isCorrect: false }
        ]
      },
      {
        text: "Which CSS property is used to change the text color of an element?",
        type: "multiple_choice",
        answers: [
          { text: "font-color", isCorrect: false },
          { text: "text-style", isCorrect: false },
          { text: "color", isCorrect: true },
          { text: "fgcolor", isCorrect: false }
        ]
      },
      {
        text: "Inside which HTML element do we put the JavaScript?",
        type: "multiple_choice",
        answers: [
          { text: "<javascript>", isCorrect: false },
          { text: "<scripting>", isCorrect: false },
          { text: "<js>", isCorrect: false },
          { text: "<script>", isCorrect: true }
        ]
      },
      {
        text: "What is the correct JavaScript syntax to change the content of the HTML element <p id='demo'>This is a demonstration.</p>?",
        type: "multiple_choice",
        answers: [
          { text: "document.getElementById('demo').innerHTML = 'Hello World!';", isCorrect: true },
          { text: "document.getElement('p').innerHTML = 'Hello World!';", isCorrect: false },
          { text: "document.getElementByName('p').innerHTML = 'Hello World!';", isCorrect: false },
          { text: "#demo.innerHTML = 'Hello World!';", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Amazing Animals",
    description: "Learn fun facts about animals around the world! Perfect for young explorers.",
    difficulty: "easy",
    timePerQuestion: 30,
    categoryId: 1, // Science
    questions: [
      {
        text: "Which animal is known as the 'King of the Jungle'?",
        type: "multiple_choice",
        answers: [
          { text: "Elephant", isCorrect: false },
          { text: "Tiger", isCorrect: false },
          { text: "Lion", isCorrect: true },
          { text: "Bear", isCorrect: false }
        ]
      },
      {
        text: "What do caterpillars turn into?",
        type: "multiple_choice",
        answers: [
          { text: "Worms", isCorrect: false },
          { text: "Butterflies", isCorrect: true },
          { text: "Beetles", isCorrect: false },
          { text: "Birds", isCorrect: false }
        ]
      },
      {
        text: "Which bird can swim but cannot fly?",
        type: "multiple_choice",
        answers: [
          { text: "Penguin", isCorrect: true },
          { text: "Eagle", isCorrect: false },
          { text: "Parrot", isCorrect: false },
          { text: "Sparrow", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "World History: Ancient Civilizations",
    description: "Explore the ancient world, from the builders of the pyramids to the great empires of Rome and Greece.",
    difficulty: "medium",
    timePerQuestion: 25,
    categoryId: 2, // History
    questions: [
      {
        text: "Which ancient civilization built the Machu Picchu complex in Peru?",
        type: "multiple_choice",
        answers: [
          { text: "Aztec", isCorrect: false },
          { text: "Maya", isCorrect: false },
          { text: "Olmec", isCorrect: false },
          { text: "Inca", isCorrect: true }
        ]
      },
      {
        text: "The ancient Egyptian writing system is known as:",
        type: "multiple_choice",
        answers: [
          { text: "Cuneiform", isCorrect: false },
          { text: "Hieroglyphics", isCorrect: true },
          { text: "Sanskrit", isCorrect: false },
          { text: "Runes", isCorrect: false }
        ]
      },
      {
        text: "Who was the first emperor of Rome?",
        type: "multiple_choice",
        answers: [
          { text: "Julius Caesar", isCorrect: false },
          { text: "Augustus", isCorrect: true },
          { text: "Nero", isCorrect: false },
          { text: "Constantine", isCorrect: false }
        ]
      }
    ]
  },
  {
    title: "Fun Number Games",
    description: "Enjoy some simple and fun number questions!",
    difficulty: "easy",
    timePerQuestion: 45,
    categoryId: 6, // Math
    questions: [
      {
        text: "If you have 3 apples and you get 2 more, how many apples do you have?",
        type: "multiple_choice",
        answers: [
          { text: "4", isCorrect: false },
          { text: "5", isCorrect: true },
          { text: "6", isCorrect: false },
          { text: "7", isCorrect: false }
        ]
      },
      {
        text: "What comes after the number 9?",
        type: "multiple_choice",
        answers: [
          { text: "8", isCorrect: false },
          { text: "10", isCorrect: true },
          { text: "11", isCorrect: false },
          { text: "12", isCorrect: false }
        ]
      },
      {
        text: "If a dog has 4 legs, how many legs do 2 dogs have?",
        type: "multiple_choice",
        answers: [
          { text: "6", isCorrect: false },
          { text: "8", isCorrect: true },
          { text: "10", isCorrect: false },
          { text: "4", isCorrect: false }
        ]
      }
    ]
  }
];

async function runSeeder() {
  console.log('Registering an Admin user...');
  
  // 1. Register a seeder user
  let token = '';
  try {
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: "QuizMaster",
        email: "master@quizarena.com",
        password: "supersecretpassword123"
      })
    });
    
    const regData = await regRes.json();
    
    if (regData.access_token) {
      token = regData.access_token;
    } else {
      // Maybe user exists, try to login
      console.log('User might exist. Trying to login...');
      const logRes = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: "QuizMaster",
          password: "supersecretpassword123"
        })
      });
      const logData = await logRes.json();
      token = logData.access_token;
    }
  } catch (err) {
    console.error('Auth failed', err);
    return;
  }

  if (!token) {
    console.error('Failed to get auth token!');
    return;
  }
  
  console.log('Successfully authenticated as QuizMaster. Seeding quizzes...');

  // 2. Add Quizzes
  for (const quiz of quizzes) {
    try {
      const res = await fetch(`${baseUrl}/quizzes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(quiz)
      });
      const data = await res.json();
      if (res.ok) {
        console.log(`✅ Passed: Created quiz "${quiz.title}"`);
      } else {
        console.error(`❌ Failed: Could not create "${quiz.title}"`, data);
      }
    } catch(e) {
      console.error(`❌ Exception creating "${quiz.title}"`, e.message);
    }
  }
  
  console.log('Done!');
}

runSeeder();
