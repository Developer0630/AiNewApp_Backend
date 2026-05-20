const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
    articleUrl: { type: String, required: true }, // Dùng URL bài viết làm ID định danh bài báo
    userId: { type: String, required: true },     // ID của người dùng (chuỗi string từ Android gửi lên)
    username: { type: String, required: true },   // Tên hiển thị của người bình luận
    content: { type: String, required: true },    // Nội dung text bình luận
    rating: { type: Number, min: 1, max: 5, default: 5 }, // Số sao đánh giá (1 đến 5 sao)
    createdAt: { type: Date, default: Date.now }  // Thời gian bình luận
});

module.exports = mongoose.models.Comment || mongoose.model('Comment', CommentSchema);