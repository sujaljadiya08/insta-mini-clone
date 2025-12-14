const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

dotenv.config();

const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

const app = express();
app.use(cors());
app.use(express.json());

// auth middleware
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token' });

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (e) {
    res.status(401).json({ message: 'Invalid token' });
  }
}

app.get('/', (req, res) => {
  res.send('API is running');
});

// signup
app.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ username, email, password });
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token, user: { _id: user._id, username: user.username, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: 'Signup error' });
  }
});

// login
app.post('/login', async (req, res) => {
  try {
    const { emailOrUsername, password } = req.body;
    const user = await User.findOne({
      $or: [{ email: emailOrUsername }, { username: emailOrUsername }],
    });
    if (!user) return res.status(400).json({ message: 'User not found' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Wrong password' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token, user: { _id: user._id, username: user.username, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: 'Login error' });
  }
});

// follow
app.post('/users/:id/follow', auth, async (req, res) => {
  try {
    const targetId = req.params.id;
    const meId = req.userId;

    if (targetId === meId) return res.status(400).json({ message: 'Cannot follow yourself' });

    const me = await User.findById(meId);
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    if (!me.following.includes(targetId)) me.following.push(targetId);
    if (!target.followers.includes(meId)) target.followers.push(meId);

    await me.save();
    await target.save();

    res.json({
      followingCount: me.following.length,
      followersCount: target.followers.length,
    });
  } catch (e) {
    res.status(500).json({ message: 'Follow error' });
  }
});

// unfollow
app.post('/users/:id/unfollow', auth, async (req, res) => {
  try {
    const targetId = req.params.id;
    const meId = req.userId;

    const me = await User.findById(meId);
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: 'User not found' });

    me.following = me.following.filter((id) => id.toString() !== targetId);
    target.followers = target.followers.filter((id) => id.toString() !== meId);

    await me.save();
    await target.save();

    res.json({
      followingCount: me.following.length,
      followersCount: target.followers.length,
    });
  } catch (e) {
    res.status(500).json({ message: 'Unfollow error' });
  }
});

// create post
app.post('/posts', auth, async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    const post = new Post({
      author: req.userId,
      imageUrl,
      caption: caption || '',
    });
    await post.save();
    res.json(post);
  } catch (e) {
    res.status(500).json({ message: 'Create post error' });
  }
});

// like
app.post('/posts/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (!post.likes.includes(req.userId)) {
      post.likes.push(req.userId);
      await post.save();
    }

    res.json({ likesCount: post.likes.length });
  } catch (e) {
    res.status(500).json({ message: 'Like error' });
  }
});

// unlike
app.post('/posts/:id/unlike', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.likes = post.likes.filter((id) => id.toString() !== req.userId);
    await post.save();

    res.json({ likesCount: post.likes.length });
  } catch (e) {
    res.status(500).json({ message: 'Unlike error' });
  }
});

// add comment
app.post('/posts/:id/comments', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const comment = new Comment({
      post: req.params.id,
      author: req.userId,
      text,
    });
    await comment.save();
    res.json(comment);
  } catch (e) {
    res.status(500).json({ message: 'Comment error' });
  }
});

// get comments
app.get('/posts/:id/comments', auth, async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('author', 'username')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (e) {
    res.status(500).json({ message: 'Get comments error' });
  }
});

// feed (all posts for now)
app.get('/feed', auth, async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('author', 'username');
    res.json(posts);
  } catch (e) {
    res.status(500).json({ message: 'Feed error' });
  }
});

// connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URL, { dbName: 'Insta_CLone' })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log('Server running on port', process.env.PORT || 5000);
    });
  })
  .catch((err) => console.error('Mongo error', err));
