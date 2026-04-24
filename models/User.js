const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    profileImage: { type: String, default: 'https://i.pravatar.cc/150?u=default' },
    role: {
        type: String,
        enum: ['admin', 'editor', 'author'],
        default: 'author'
    }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);