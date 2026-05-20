const mongoose = require('mongoose');

const BookmarkSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    url: { type: String, required: true, unique: true }, // Không cho lưu trùng link
    image: { type: String },
    source: { 
        name: { type: String, default: "tin tức" },
        url: { type: String}
        
    },
    // Lưu luôn kết quả phân tích của Gemini vào đây để lần sau không cần gọi lại API tốn tiền/gói
    ai_analysis: {
        summary: { type: String },
        difficulty: { type: String },
        tech_stack: [{ type: String }],
        key_takeaway: { type: String }
    },
    savedAt: { type: Date, default: Date.now }
});
BookmarkSchema.index({ userId: 1, url: 1 }, { unique: true });
module.exports = mongoose.models.Bookmark || mongoose.model('Bookmark', BookmarkSchema);