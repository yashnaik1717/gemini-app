import { useState } from 'react';
import './App.css';
import axios from 'axios';

function App() {
  // --- AUTH STATES ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState('login'); // 'login' or 'signup'
  
  // Login Inputs
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup Inputs
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState(''); // Stores the Base64 image string

  // Current User Info
  const [currentUser, setCurrentUser] = useState('');
  const [currentUserPhoto, setCurrentUserPhoto] = useState('');

  // --- CHAT STATES ---
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [history, setHistory] = useState([]); // NEW: State to store history

  // --- HELPER: Handle Image Upload ---
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Limit file size to 500KB to prevent LocalStorage crash
      if (file.size > 500000) {
        alert("File is too big! Please choose an image smaller than 500KB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result); // This converts image to a text string
      };
      reader.readAsDataURL(file);
    }
  };

  // --- AUTH HANDLERS ---
  
  const handleSignup = () => {
    // Basic Validation
    if(!signupUsername || !signupPassword || !fullName || !email || !phone) {
      alert("Please fill in all details (Photo is optional)");
      return;
    }

    const existingUsers = JSON.parse(localStorage.getItem('gemini_users')) || [];

    // Check if user already exists
    const userExists = existingUsers.find(u => u.username === signupUsername);
    if(userExists) {
      alert("Username already taken! Please choose another.");
      return;
    }

    // Save new user with all details
    const newUser = { 
      username: signupUsername, 
      password: signupPassword,
      fullName,
      email,
      phone,
      photo // Saving the image string
    };

    existingUsers.push(newUser);
    localStorage.setItem('gemini_users', JSON.stringify(existingUsers));
    
    alert("Signup Successful! Please Login.");
    
    // Clear Form & Switch to Login
    setView('login');
    setSignupUsername('');
    setSignupPassword('');
    setFullName('');
    setEmail('');
    setPhone('');
    setPhoto('');
  };

  const handleLogin = () => {
    const existingUsers = JSON.parse(localStorage.getItem('gemini_users')) || [];
    
    // Find matching user
    const user = existingUsers.find(u => u.username === loginUsername && u.password === loginPassword);

    if(user) {
      setIsLoggedIn(true);
      setCurrentUser(user.username);
      setCurrentUserPhoto(user.photo); // Load their specific photo
    } else {
      alert("Invalid Username or Password");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
    setCurrentUserPhoto('');
    setLoginUsername('');
    setLoginPassword('');
    setQuestion('');
    setResponse('');
    setHistory([]); // Clear history on logout
  };

  // --- CHAT HANDLERS ---

  const submitHandler = (e) => {
    e.preventDefault();
    console.log("Sending question:", question);

    if(!question.trim()) return;

    // Default to port 5000 (standard backend)
    axios.post('http://localhost:5000/chat', {
      question: question
    })
    .then((res) => {
      const answer = res.data.answer || res.data.response || "No answer received";
      setResponse(answer);

      // NEW: Add to history
      setHistory(prev => [...prev, { question: question, response: answer }]);
    })
    .catch((err) => {
      console.error("Error connecting to backend:", err);
      setResponse("Error: Could not connect to backend.");
    });
  }

  const speakHandler = () => {
    if (!response) return;
    const utterance = new SpeechSynthesisUtterance(response);
    window.speechSynthesis.speak(utterance);
  }

  // --- RENDER LOGIC ---

  if (!isLoggedIn) {
    return (
      <div className="App">
        <div className="auth-container">
          <div className="auth-header">
            {view === 'login' ? 'Welcome Back' : 'Sign Up Please'}
          </div>

          {view === 'login' ? (
            // --- LOGIN FORM ---
            <>
              <input 
                className="auth-input"
                type="text" 
                placeholder="Username" 
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />
              <input 
                className="auth-input"
                type="password" 
                placeholder="Password" 
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
              <button onClick={handleLogin}>Login</button>
              <div className="auth-toggle" onClick={() => setView('signup')}>
                Don't have an account? <span>Sign Up</span>
              </div>
            </>
          ) : (
            // --- SIGNUP FORM ---
            <>
              <input 
                className="auth-input"
                type="text" 
                placeholder="Full Name" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <input 
                className="auth-input"
                type="email" 
                placeholder="Email Address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input 
                className="auth-input"
                type="tel" 
                placeholder="Phone Number" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <input 
                className="auth-input"
                type="text" 
                placeholder="Create Username" 
                value={signupUsername}
                onChange={(e) => setSignupUsername(e.target.value)}
              />
              <input 
                className="auth-input"
                type="password" 
                placeholder="Strong Password" 
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
              />
              
              <label className="file-input-label">Upload Profile Photo:</label>
              <input 
                className="auth-input"
                type="file" 
                accept="image/*"
                onChange={handlePhotoUpload}
                style={{ color: 'white' }}
              />

              <button onClick={handleSignup}>Create Account</button>
              <div className="auth-toggle" onClick={() => setView('login')}>
                Already have an account? <span>Login</span>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // --- CHAT INTERFACE ---
  return (
    <div className="App">
      
      <div className="chat-container">
        {/* NEW: HISTORY SIDEBAR */}
        <div className="history-sidebar">
          <h3>Chat History</h3>
          <div className="history-list">
            {history.length === 0 ? (
              <p className="no-history">No chats yet.</p>
            ) : (
              history.map((item, index) => (
                <div key={index} className="history-item">
                  <p className="hist-q">Q: {item.question}</p>
                  <p className="hist-a">A: {item.response ? item.response.substring(0, 40) + "..." : "..."}</p>
                </div>
              ))
            )}
          </div>
          <button className="logout-btn-sidebar" onClick={handleLogout}>Logout</button>
        </div>

        {/* NEW: MAIN CHAT AREA (Wraps the two boxes) */}
        <div className="main-chat-area">
          <div className='box'>
            <div className='profile-pic'>
              {/* Logic: If user has a photo, show it. If not, show default. */}
              <img 
                className='pic' 
                src={currentUserPhoto ? currentUserPhoto : require("./assets/users.png")} 
                alt="User" 
              />
            </div>
            <p className='lable'>{currentUser}</p>
            <textarea 
              placeholder='Write your question here...' 
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button onClick={submitHandler}>Send</button>
          </div>

          <div className='box'>
            <div className='profile-pic'>
              <img className='pic' src={require("./assets/gemini.png")} alt="AI" />
            </div>
            <p className='lable'>Gemini AI</p>
            <textarea 
              value={response} 
              readOnly 
              placeholder='AI response will appear here...'
            />
            <button onClick={speakHandler}>Speak</button>
          </div>
        </div>
      </div>
    </div>
  );
  
}

export default App;