const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    ISBN: {
        type: String,
        required: true,
        unique: true,
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Author',
        required: true,
    },
    type: {
        type: String,
        trim: true,
    },
    publisher: {
        type: String,
        trim: true,
    },
    edition: {
        type: String,
        trim: true,
    },
    language: {
        type: String,
        trim: true,
    },
    pageCount: {
        type: Number,
        min: 1,
    },
    genre: {
        type: String,
        required: true,
    },
    publishedYear: {
        type: Number,
    },
    coverImageUrl: {
        type: String,
        trim: true,
    },
    likedBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    ],
    likeCount: {
        type: Number,
        default: 0,
        min: 0,
    },
    media: [
        {
            type: {
                type: String,
                enum: ['image', 'video', 'audio', 'other'],
                default: 'image',
            },
            url: {
                type: String,
                required: true,
                trim: true,
            },
        },
    ],
    available: {
        type: Boolean,
        default: true,
    },
    status: {
        type: String,
        enum: ['available', 'borrowed', 'on_hold', 'lost', 'damaged'],
        default: 'available',
    },
    conditionNotes: {
        type: String,
        trim: true,
    },
});

module.exports = mongoose.model('Book', bookSchema);
