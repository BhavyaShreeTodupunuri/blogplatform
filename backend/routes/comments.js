const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const commentsFile = path.join(__dirname, '../data/comments.json');

const getComments = () => {
    try { return JSON.parse(fs.readFileSync(commentsFile, 'utf8')); }
    catch { return []; }
};

const saveComments = (comments) => {
    fs.writeFileSync(commentsFile, JSON.stringify(comments, null, 2));
};

const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ message: 'Please login to comment!' });
    }
};

// GET comments for a post
router.get('/:postId', (req, res) => {
    const comments = getComments();
    const postComments = comments.filter(c => c.postId === req.params.postId);
    res.json(postComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// ADD comment
router.post('/', authMiddleware, (req, res) => {
    const comments = getComments();
    const newComment = {
        id: Date.now().toString(),
        postId: req.body.postId,
        author: req.user.name,
        authorId: req.user.userId,
        content: req.body.content,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(req.user.name)}&background=c8b4e8&color=fff&size=100`,
        createdAt: new Date().toISOString()
    };
    comments.push(newComment);
    saveComments(comments);
    res.status(201).json(newComment);
});

// DELETE comment
router.delete('/:id', authMiddleware, (req, res) => {
    const comments = getComments();
    const comment = comments.find(c => c.id === req.params.id);

    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.authorId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized!' });
    }

    const filtered = comments.filter(c => c.id !== req.params.id);
    saveComments(filtered);
    res.json({ message: 'Comment deleted!' });
});

module.exports = router;