const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');

// Get notifications for user
router.get('/:userId', async (req, res) => {
  try {
    const notifs = await Notification.find({ recipient: req.params.userId })
      .populate('sender', 'username displayName avatar')
      .populate('post', 'content image')
      .sort({ createdAt: -1 })
      .limit(30);
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark all as read
router.put('/:userId/read', async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.params.userId, read: false }, { read: true });
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unread count
router.get('/:userId/unread-count', async (req, res) => {
  try {
    const count = await Notification.countDocuments({ recipient: req.params.userId, read: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
