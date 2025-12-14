import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Navbar from '../components/Navbar';

function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  // Using object to store comment text for each post (keyed by postId)
  // This way each post has its own comment input state
  const [commentTexts, setCommentTexts] = useState({});
  // Store comments separately by post ID for easier access
  const [comments, setComments] = useState({});

  useEffect(() => {
    loadFeed();
  }, []);

  async function loadFeed() {
    try {
      const res = await api.get('/feed');
      setPosts(res.data);
      
      // load comments for each post
      // Doing this in a loop - could optimize with Promise.all later if needed
      for (const post of res.data) {
        loadComments(post._id);
      }
    } catch (err) {
      console.error('Failed to load feed:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadComments(postId) {
    try {
      const res = await api.get(`/posts/${postId}/comments`);
      setComments(prev => ({ ...prev, [postId]: res.data }));
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  }

  async function handleLike(postId) {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const post = posts.find(p => p._id === postId);
      // Check if current user already liked this post
      // Converting to string for comparison (MongoDB IDs can be tricky)
      const isLiked = post.likes.some(like => like.toString() === user._id);
      
      // Toggle like/unlike based on current state
      if (isLiked) {
        await api.post(`/posts/${postId}/unlike`);
      } else {
        await api.post(`/posts/${postId}/like`);
      }
      
      // Reload feed to get updated like count
      // Could optimize this to just update the specific post instead
      loadFeed();
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  }

  async function handleComment(postId) {
    const text = commentTexts[postId]?.trim();
    if (!text) return;

    try {
      await api.post(`/posts/${postId}/comments`, { text });
      setCommentTexts(prev => ({ ...prev, [postId]: '' }));
      loadComments(postId);
      loadFeed(); // refresh to update like counts
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  }

  // Helper function to get user initials for avatar
  // Simple fallback since we're not storing profile pictures
  function getInitials(username) {
    return username ? username.charAt(0).toUpperCase() : '?';
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="feed-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="feed-container">
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#8e8e8e' }}>
            <p>No posts yet. Create one to get started!</p>
          </div>
        ) : (
          posts.map((post) => {
            const postComments = comments[post._id] || [];
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const isLiked = post.likes.some(like => like.toString() === user._id);
            const commentText = commentTexts[post._id] || '';

            return (
              <div key={post._id} className="post-card">
                {/* post header */}
                <div className="post-header">
                  <Link 
                    to={`/profile/${post.author?._id}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="post-avatar">
                      {getInitials(post.author?.username)}
                    </div>
                    <div className="post-username">{post.author?.username}</div>
                  </Link>
                </div>

                {/* post image */}
                <Link to={`/post/${post._id}`}>
                  <img 
                    src={post.imageUrl} 
                    alt={post.caption || 'Post'} 
                    className="post-image"
                    style={{ cursor: 'pointer' }}
                    onError={(e) => {
                      // prevent infinite loop - use data URI if placeholder fails
                      // Had issues with broken image URLs causing infinite error loops
                      // This checks if we're already showing a placeholder before trying again
                      if (!e.target.src.startsWith('data:')) {
                        e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="614" height="614"%3E%3Crect fill="%23ddd" width="614" height="614"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage not found%3C/text%3E%3C/svg%3E';
                      } else {
                        e.target.style.display = 'none'; // hide if even placeholder fails
                      }
                    }}
                  />
                </Link>

                {/* post actions */}
                <div className="post-actions">
                  <button 
                    className="post-action-btn"
                    onClick={() => handleLike(post._id)}
                  >
                    {isLiked ? '❤️' : '🤍'}
                  </button>
                  <button className="post-action-btn">💬</button>
                  <button className="post-action-btn">📤</button>
                </div>

                {/* likes count */}
                {post.likes.length > 0 && (
                  <div className="post-likes">
                    {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
                  </div>
                )}

                {/* caption */}
                {post.caption && (
                  <div className="post-caption">
                    <Link 
                      to={`/post/${post._id}`}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <strong>{post.author?.username}</strong>
                      {post.caption}
                    </Link>
                  </div>
                )}

                {/* comments */}
                {/* Only show first 3 comments on feed - click to see all */}
                {postComments.length > 0 && (
                  <div className="post-comments">
                    {postComments.slice(0, 3).map((comment) => (
                      <div key={comment._id} className="comment-item">
                        <strong>{comment.author?.username}</strong>
                        {comment.text}
                      </div>
                    ))}
                    {postComments.length > 3 && (
                      <Link 
                        to={`/post/${post._id}`}
                        style={{ color: '#8e8e8e', fontSize: '14px', marginTop: '4px', textDecoration: 'none' }}
                      >
                        View all {postComments.length} comments
                      </Link>
                    )}
                  </div>
                )}

                {/* comment form */}
                <form 
                  className="comment-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleComment(post._id);
                  }}
                >
                  <input
                    type="text"
                    className="comment-input"
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => {
                      setCommentTexts(prev => ({ ...prev, [post._id]: e.target.value }));
                    }}
                  />
                  <button
                    type="submit"
                    className={`comment-submit ${commentText.trim() ? 'active' : ''}`}
                  >
                    Post
                  </button>
                </form>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Feed;
