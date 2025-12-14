import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import Navbar from '../components/Navbar';

function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      loadProfile();
    } else {
      // if no userId in URL, try to get current user's ID
      // This handles the case where someone navigates to /profile without an ID
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (currentUser._id) {
        navigate(`/profile/${currentUser._id}`, { replace: true });
      } else {
        console.error('No userId in URL and no user logged in');
        navigate('/');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    // Disabled warning because we only want to reload when userId changes, not navigate
  }, [userId]);

  async function loadProfile() {
    if (!userId) {
      console.error('No userId provided');
      navigate('/');
      return;
    }

    // Debug logs - helpful when troubleshooting routing issues
    console.log('Loading profile for userId:', userId);
    console.log('Current user from localStorage:', JSON.parse(localStorage.getItem('user') || '{}'));
    
    try {
      setLoading(true);
      const res = await api.get(`/users/${userId}`);
      console.log('Profile loaded successfully:', res.data);
      setProfile(res.data);
      setFollowing(res.data.isFollowing || false); // set initial follow state
    } catch (err) {
      console.error('Failed to load profile:', err);
      console.error('Error details:', err.response?.data);
      console.error('Error status:', err.response?.status);
      console.error('Requested userId:', userId);
      
      if (err.response?.status === 404) {
        // if user not found, check if it's the current user's profile
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (currentUser._id === userId) {
          alert('Your profile was not found. Please log out and log in again.');
          navigate('/login');
        } else {
          alert('User not found');
          navigate('/');
        }
      } else if (err.response?.status === 401) {
        alert('Please log in again');
        navigate('/login');
      } else {
        const errorMsg = err.response?.data?.message || err.message || 'Failed to load profile. Please try again.';
        alert(errorMsg);
        console.error('Full error:', err);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleFollow() {
    if (followLoading) return; // prevent double clicks - learned this the hard way!
    
    try {
      setFollowLoading(true);
      // Toggle follow/unfollow based on current state
      if (following) {
        await api.post(`/users/${userId}/unfollow`);
        setFollowing(false);
      } else {
        await api.post(`/users/${userId}/follow`);
        setFollowing(true);
      }
      // reload profile to update follower/following counts
      // Could optimize to just update counts without full reload
      await loadProfile();
    } catch (err) {
      console.error('Failed to follow/unfollow:', err);
      alert(err.response?.data?.message || 'Failed to follow/unfollow user');
    } finally {
      setFollowLoading(false);
    }
  }

  function getInitials(username) {
    return username ? username.charAt(0).toUpperCase() : '?';
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="profile-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div>
        <Navbar />
        <div className="profile-container">
          <p>User not found</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar-large">
            {getInitials(profile.user.username)}
          </div>
          <div className="profile-info">
            <div className="profile-username-section">
              <h2>{profile.user.username}</h2>
              {!profile.isOwnProfile && (
                <button 
                  className={`follow-btn ${following ? 'following' : ''}`}
                  onClick={handleFollow}
                  disabled={followLoading}
                >
                  {followLoading ? '...' : (following ? 'Unfollow' : 'Follow')}
                </button>
              )}
              {profile.isOwnProfile && (
                <Link to="/create" className="create-post-link">
                  Create Post
                </Link>
              )}
            </div>
            <div className="profile-stats">
              <div className="stat-item">
                <strong>{profile.posts.length}</strong> posts
              </div>
              <div className="stat-item">
                <strong>{profile.user.followersCount}</strong> followers
              </div>
              <div className="stat-item">
                <strong>{profile.user.followingCount}</strong> following
              </div>
            </div>
          </div>
        </div>

        {profile.posts.length === 0 ? (
          <div className="no-posts">
            <p>No posts yet</p>
          </div>
        ) : (
          <div className="profile-posts-grid">
              {profile.posts.map((post) => (
              <Link 
                key={post._id} 
                to={`/post/${post._id}`}
                className="profile-post-item"
              >
                <img 
                  src={post.imageUrl} 
                  alt={post.caption || 'Post'} 
                  onError={(e) => {
                    // prevent infinite loop - use data URI if placeholder fails
                    // Same error handling pattern as Feed component
                    if (!e.target.src.startsWith('data:')) {
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="300"%3E%3Crect fill="%23ddd" width="300" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo image%3C/text%3E%3C/svg%3E';
                    } else {
                      e.target.style.display = 'none';
                    }
                  }}
                />
                <div className="post-overlay">
                  <span>❤️ {post.likes.length}</span>
                  <span>💬</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;

