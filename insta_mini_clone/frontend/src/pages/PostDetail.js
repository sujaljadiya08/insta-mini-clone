import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import Navbar from '../components/Navbar';

function PostDetail() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPost();
  }, [postId]);

  async function loadPost() {
    try {
      const res = await api.get(`/posts/${postId}`);
      setPost(res.data.post);
      setComments(res.data.comments); // comments come sorted from backend
    } catch (err) {
      console.error('Failed to load post:', err);
      if (err.response?.status === 404) {
        navigate('/'); // redirect to feed if post doesn't exist
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleLike() {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const isLiked = post.likes.some(like => like.toString() === user._id);
      
      // Toggle like state - same logic as Feed component
      if (isLiked) {
        await api.post(`/posts/${postId}/unlike`);
      } else {
        await api.post(`/posts/${postId}/like`);
      }
      
      // Reload to get updated like count
      loadPost();
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  }

  async function handleComment(e) {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    try {
      await api.post(`/posts/${postId}/comments`, { text });
      setCommentText('');
      loadPost();
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  }

  function getInitials(username) {
    return username ? username.charAt(0).toUpperCase() : '?';
  }

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="post-detail-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div>
        <Navbar />
        <div className="post-detail-container">
          <p>Post not found</p>
        </div>
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isLiked = post.likes.some(like => like.toString() === user._id);

  return (
    <div>
      <Navbar />
      <div className="post-detail-container">
        <div className="post-detail-card">
          <div className="post-detail-image">
            <img 
              src={post.imageUrl} 
              alt={post.caption || 'Post'}
              onError={(e) => {
                // prevent infinite loop - use data URI if placeholder fails
                // Reusing the same error handling pattern from Feed and Profile
                if (!e.target.src.startsWith('data:')) {
                  e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="600"%3E%3Crect fill="%23ddd" width="600" height="600"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage not found%3C/text%3E%3C/svg%3E';
                } else {
                  e.target.style.display = 'none';
                }
              }}
            />
          </div>
          
          <div className="post-detail-content">
            {/* header */}
            <div className="post-detail-header">
              <Link to={`/profile/${post.author._id}`} className="post-author-link">
                <div className="post-avatar">
                  {getInitials(post.author.username)}
                </div>
                <div className="post-username">{post.author.username}</div>
              </Link>
            </div>

            {/* comments section */}
            <div className="post-detail-comments">
              {/* caption */}
              {post.caption && (
                <div className="comment-item">
                  <strong>{post.author.username}</strong>
                  {post.caption}
                </div>
              )}

              {/* comments list */}
              {comments.map((comment) => (
                <div key={comment._id} className="comment-item">
                  <strong>{comment.author.username}</strong>
                  {comment.text}
                </div>
              ))}

              {comments.length === 0 && !post.caption && (
                <div className="no-comments">No comments yet</div>
              )}
            </div>

            {/* actions */}
            <div className="post-detail-actions">
              <div className="post-actions">
                <button 
                  className="post-action-btn"
                  onClick={handleLike}
                >
                  {isLiked ? '❤️' : '🤍'}
                </button>
                <button className="post-action-btn">💬</button>
                <button className="post-action-btn">📤</button>
              </div>

              {post.likes.length > 0 && (
                <div className="post-likes">
                  {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
                </div>
              )}

              {/* comment form */}
              <form className="comment-form" onSubmit={handleComment}>
                <input
                  type="text"
                  className="comment-input"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button
                  type="submit"
                  className={`comment-submit ${commentText.trim() ? 'active' : ''}`}
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostDetail;

