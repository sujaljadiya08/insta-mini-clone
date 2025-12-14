import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import Navbar from '../components/Navbar';

function CreatePost() {
  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); // clear any previous errors
    setLoading(true);

    try {
      await api.post('/posts', { imageUrl, caption });
      // Navigate back to feed after successful post creation
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Navbar />
      <div className="create-post-container">
        <div className="create-post-box">
          <h2>Create New Post</h2>
          
          {error && (
            <div style={{ color: '#ed4956', fontSize: '14px', marginBottom: '16px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input
              type="url"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              required
            />

            <textarea
              placeholder="Write a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={2200} // Instagram-style character limit
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Posting...' : 'Share'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreatePost;
