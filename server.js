require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const User = require('./models/User');
const Article = require('./models/Article');
const { verifyToken, isAdmin } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(cors()); // Allows your HTML frontend to talk to this backend
app.use(express.static('./')); // Serve static files from root

// ==========================================
// DATABASE CONNECTION
// ==========================================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Failed to connect to MongoDB:', err));

// ==========================================
// AUTH & USER ROUTES
// ==========================================

// 1. Initial setup: Create the first Super Admin (Run this once, then remove or secure it)
app.post('/api/setup-admin', async (req, res) => {
    try {
        const adminExists = await User.findOne({ role: 'admin' });
        if (adminExists) return res.status(403).json({ message: 'Admin already exists. Setup disabled.' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt); // Default password

        const admin = new User({
            name: 'IEEE CAS Admin',
            email: 'admin@cas.org',
            password: hashedPassword,
            profileImage: 'https://i.pravatar.cc/150?u=admin',
            role: 'admin'
        });

        await admin.save();
        res.status(201).json({ message: 'Initial admin created. Email: admin@cas.org, Pass: admin123' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Login Route (Generates JWT)
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'User not found' });

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ message: 'Invalid credentials' });

        // Create JWT payload
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. Create New User (Protected: Admin Only)
app.post('/api/users', verifyToken, isAdmin, async (req, res) => {
    try {
        const { name, email, password, role, profileImage } = req.body;

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ name, email, password: hashedPassword, role, profileImage });
        await newUser.save();

        res.status(201).json({ message: 'User created successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// ARTICLE ROUTES
// ==========================================

// 4. Publish an Article (Protected: Logged in users only)
app.post('/api/articles', verifyToken, async (req, res) => {
    try {
        const { title, category, content, featuredImage, readTime } = req.body;

        const newArticle = new Article({
            title,
            category,
            content,
            featuredImage,
            readTime,
            author: req.user.id // Extracted from the JWT
        });

        await newArticle.save();
        res.status(201).json({ message: 'Article published successfully', article: newArticle });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 5. Get all Articles (Public: Anyone can read the blog)
app.get('/api/articles', async (req, res) => {
    try {
        // .populate() pulls in the author's name and profile image from the User collection
        const articles = await Article.find().populate('author', 'name profileImage').sort({ createdAt: -1 });
        res.json(articles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// START SERVER
// ==========================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});