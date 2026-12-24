const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    displayName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    profileImage: { type: String },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
});

module.exports = mongoose.model('User', UserSchema);
