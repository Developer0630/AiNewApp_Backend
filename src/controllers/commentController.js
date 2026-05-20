const Comment = require('../models/Comment');

// 1. Hàm thêm bình luận mới kèm rating số sao
exports.addComment = async (req, res) => {
    try {
        const { articleUrl, userId, username, content, rating } = req.body;

        if (!articleUrl || !userId || !content) {
            return res.status(400).json({ status: "error", message: "Điền thiếu thông tin rồi bro ơi! 📝" });
        }

        const newComment = new Comment({
            articleUrl,
            userId,
            username,
            content,
            rating: rating || 5 // Nếu không chọn mặc định là 5 sao rực rỡ
        });

        await newComment.save();
        res.status(201).json({ status: "success", message: "Đăng bình luận thành công! 🎉", data: newComment });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

// 2. Hàm lấy tất cả bình luận của một bài báo dựa theo URL bài báo đó
exports.getComments = async (req, res) => {
    try {
        const { articleUrl } = req.query; // Nhận URL từ query parameters (?articleUrl=...)
        if (!articleUrl) {
            return res.status(400).json({ status: "error", message: "Thiếu URL bài viết rồi!" });
        }

        // Tìm kiếm và sắp xếp cái nào mới bình luận thì đẩy lên đầu (sort -1)
        const comments = await Comment.find({ articleUrl }).sort({ createdAt: -1 });
        res.status(200).json({ status: "success", data: comments });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};