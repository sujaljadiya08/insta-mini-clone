import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.clear();
    navigate('/login');
  }

  // get current user for profile link
  const userStr = localStorage.getItem('user');
  let user = null;
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (e) {
    console.error('Error parsing user from localStorage:', e);
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          Instagram
        </Link>
        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/create">Create</Link>
          {user && user._id ? (
            <Link to={`/profile/${user._id}`}>Profile</Link>
          ) : (
            <span style={{ color: '#E1306C', fontSize: '14px' }}>Profile</span>
          )}
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
