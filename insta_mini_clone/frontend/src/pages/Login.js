import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

function Login({ setUser }) {
  const [emailOrUsername, setValue] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/login', {
        emailOrUsername, // backend accepts either email or username
        password,
      });

      // save token and user data to localStorage for persistence
      // Token is used for authenticated API requests
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      
      // Update App component's user state if setUser prop is provided
      if (setUser) {
        setUser(res.data.user);
      }

      navigate('/'); // redirect to feed after successful login
    } catch (err) {
      // show error message from backend, or generic message if none provided
      setError(err.response?.data?.message || 'Login failed. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Instagram</h2>
        <form onSubmit={handleSubmit}>
          {error && <div style={{ color: '#ed4956', fontSize: '14px', marginBottom: '10px', textAlign: 'center' }}>{error}</div>}
          
          <input
            placeholder="Email or Username"
            value={emailOrUsername}
            onChange={(e) => setValue(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log In'}
          </button>

          <p>
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;
