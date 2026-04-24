const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: {
        type: String,
        enum: ['VLSI', 'Embedded Systems', 'Space Tech', 'Communication', 'AI/ML in Electronics'],
        required: true
    },
    content: { type: String, required: true },
    featuredImage: { type: String, default: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1000' },
    readTime: { type: String, default: '5 mins read' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Article', ArticleSchema);