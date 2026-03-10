const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

// Get feed (posts from following + own)
router.get('/feed/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    const ids = [...user.following, user._id];
    const posts = await Post.find({ user: { $in: ids } })
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar')
      .populate('originalPost')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all posts (explore/trending)
router.get('/explore', async (req, res) => {
  try {
    const { tag, sort } = req.query;
    let query = {};
    if (tag) query.tags = tag;

    let sortOption = { createdAt: -1 };
    if (sort === 'trending') sortOption = { likes: -1, views: -1 };

    const posts = await Post.find(query)
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar')
      .sort(sortOption)
      .limit(50);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get trending tags
router.get('/trending-tags', async (req, res) => {
  try {
    const tags = await Post.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.json(tags);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user posts
router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Post.find({ user: req.params.userId })
      .populate('user', 'username displayName avatar')
      .populate('comments.user', 'username displayName avatar')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create post
router.post('/', upload.single('media'), async (req, res) => {
  try {
    const { userId, content, tags } = req.body;
    const postData = {
      user: userId,
      content,
      tags: tags ? JSON.parse(tags) : []
    };

    if (req.file) {
      const isVideo = req.file.mimetype.startsWith('video');
      if (isVideo) postData.video = `/uploads/${req.file.filename}`;
      else postData.image = `/uploads/${req.file.filename}`;
    }

    const post = new Post(postData);
    await post.save();
    await User.findByIdAndUpdate(userId, { $inc: { postsCount: 1 } });
    await post.populate('user', 'username displayName avatar');
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Like / Unlike post
router.post('/:id/like', async (req, res) => {
  try {
    const { userId } = req.body;
    const post = await Post.findById(req.params.id).populate('user', 'username displayName');

    const liked = post.likes.includes(userId);
    if (liked) {
      post.likes.pull(userId);
    } else {
      post.likes.push(userId);
      if (post.user._id.toString() !== userId) {
        const liker = await User.findById(userId);
        const notif = new Notification({
          recipient: post.user._id,
          sender: userId,
          type: 'like',
          post: post._id,
          message: `${liker.displayName} liked your post`
        });
        await notif.save();
      }
    }
    await post.save();
    res.json({ liked: !liked, likes: post.likes.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Comment on post
router.post('/:id/comment', async (req, res) => {
  try {
    const { userId, text } = req.body;
    const post = await Post.findById(req.params.id).populate('user', 'username displayName');
    const commenter = await User.findById(userId);

    post.comments.push({ user: userId, text });
    await post.save();

    if (post.user._id.toString() !== userId) {
      const notif = new Notification({
        recipient: post.user._id,
        sender: userId,
        type: 'comment',
        post: post._id,
        message: `${commenter.displayName} commented on your post`
      });
      await notif.save();
    }

    await post.populate('comments.user', 'username displayName avatar');
    res.json(post.comments[post.comments.length - 1]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete post
router.delete('/:id', async (req, res) => {
  try {
    const { userId } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.user.toString() !== userId) return res.status(403).json({ error: 'Unauthorized' });
    await post.deleteOne();
    await User.findByIdAndUpdate(userId, { $inc: { postsCount: -1 } });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
