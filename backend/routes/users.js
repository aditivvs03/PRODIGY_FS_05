const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Notification = require('../models/Notification');

// Get all users (for explore)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-__v').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create user
router.post('/', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'username displayName avatar')
      .populate('following', 'username displayName avatar');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Follow / Unfollow
router.post('/:id/follow', async (req, res) => {
  try {
    const { currentUserId } = req.body;
    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) return res.status(404).json({ error: 'User not found' });

    const isFollowing = targetUser.followers.includes(currentUserId);

    if (isFollowing) {
      targetUser.followers.pull(currentUserId);
      currentUser.following.pull(req.params.id);
    } else {
      targetUser.followers.push(currentUserId);
      currentUser.following.push(req.params.id);

      // Create notification
      const notif = new Notification({
        recipient: req.params.id,
        sender: currentUserId,
        type: 'follow',
        message: `${currentUser.displayName} started following you`
      });
      await notif.save();
    }

    await targetUser.save();
    await currentUser.save();

    res.json({ following: !isFollowing, followers: targetUser.followers.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get suggested users (not following)
router.get('/:id/suggestions', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    const excluded = [...user.following, user._id];
    const suggestions = await User.find({ _id: { $nin: excluded } })
      .select('username displayName avatar followers')
      .limit(5);
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
