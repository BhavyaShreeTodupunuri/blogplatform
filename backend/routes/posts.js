const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const postsFile = path.join(__dirname, '../data/posts.json');

const getPosts = () => {
    try { return JSON.parse(fs.readFileSync(postsFile, 'utf8')); }
    catch { return []; }
};

const savePosts = (posts) => {
    fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));
};

const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ message: 'Please login first!' });
    }
};

// GET all posts
router.get('/', (req, res) => {
    const posts = getPosts();
    const { category, search, featured } = req.query;
    let filtered = posts;

    if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
    }
    if (search) {
        filtered = filtered.filter(p =>
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.content.toLowerCase().includes(search.toLowerCase())
        );
    }
    if (featured === 'true') {
        filtered = filtered.filter(p => p.featured);
    }

    // Return without full content for listing
    const listing = filtered.map(p => ({
        id: p.id,
        title: p.title,
        excerpt: p.excerpt,
        category: p.category,
        tags: p.tags,
        author: p.author,
        authorId: p.authorId,
        image: p.image,
        likes: p.likes,
        featured: p.featured,
        createdAt: p.createdAt
    }));

    res.json(listing.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// GET single post
router.get('/:id', (req, res) => {
    const posts = getPosts();
    const post = posts.find(p => p.id === req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
});

// CREATE post
router.post('/', authMiddleware, (req, res) => {
    const posts = getPosts();
    const { title, content, category, tags, image, featured } = req.body;

    const newPost = {
        id: Date.now().toString(),
        title,
        content,
        excerpt: content.substring(0, 150) + '...',
        category: category || 'General',
        tags: tags || [],
        author: req.user.name,
        authorId: req.user.userId,
        image: image || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800',
        likes: 0,
        featured: featured || false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    posts.push(newPost);
    savePosts(posts);
    res.status(201).json(newPost);
});

// UPDATE post
router.put('/:id', authMiddleware, (req, res) => {
    const posts = getPosts();
    const index = posts.findIndex(p => p.id === req.params.id);

    if (index === -1) return res.status(404).json({ message: 'Post not found' });

    // Only author or admin can edit
    if (posts[index].authorId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized!' });
    }

    posts[index] = {
        ...posts[index],
        ...req.body,
        excerpt: req.body.content ? req.body.content.substring(0, 150) + '...' : posts[index].excerpt,
        updatedAt: new Date().toISOString()
    };

    savePosts(posts);
    res.json(posts[index]);
});

// DELETE post
router.delete('/:id', authMiddleware, (req, res) => {
    const posts = getPosts();
    const post = posts.find(p => p.id === req.params.id);

    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (post.authorId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized!' });
    }

    const filtered = posts.filter(p => p.id !== req.params.id);
    savePosts(filtered);
    res.json({ message: 'Post deleted!' });
});

// LIKE post
router.post('/:id/like', (req, res) => {
    const posts = getPosts();
    const index = posts.findIndex(p => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Post not found' });
    posts[index].likes += 1;
    savePosts(posts);
    res.json({ likes: posts[index].likes });
});

module.exports = router;