const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: {
        type: String,
        enum: ['VLSI', 'Embedded Systems', 'Space Tech', 'Communication', 'AI/ML in Electronics'],
        required: true
    },
    content: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Article', ArticleSchema);