const Bookmark = require('../models/Bookmark');

// 1. Lưu bài viết vào Database
exports.saveBookmark = async (req, res) => {
    try {
        const { userId,title, description, url, image, source, ai_analysis } = req.body;

        // Kiểm tra xem bài này đã được lưu trước đó chưa
        const existingBookmark = await Bookmark.findOne({ url });
        if (existingBookmark) {
            return res.status(400).json({ status: "error", message: "Bài viết này đã có trong mục Đã lưu!" });
        }
        if (!userId) {
            return res.status(400).json({ status: "error", message: "Phải có userId mới biết lưu cho ai " });
        }
        const newBookmark = new Bookmark({
            userId,title, description, url, image, source, ai_analysis
        });

        await newBookmark.save();
        return res.json({ status: "success", message: "Đã lưu bài viết thành công!" });

    } catch (error) {
        console.error("Lỗi lưu bookmark:", error.message);
        if (error.code === 11000) {
            return res.status(400).json({ status: "error", message: "Bài này đã lưu trước đó " });
        }
        return res.status(500).json({ status: "error", message: "Không thể lưu bài viết lúc này" });
    }
};

// 2. Lấy toàn bộ danh sách bài viết đã lưu về Android hiển thị
exports.getAllBookmarks = async (req, res) => {
    try {
        const { userId } = req.query; // Nhận ?userId=... từ Android gửi lên

        if (!userId) {
            return res.status(400).json({ status: "error", message: "Thiếu thông tin userId " });
        }

        // CHỈ TÌM những bài viết thuộc về userId này
        const bookmarks = await Bookmark.find({ userId }).sort({ savedAt: -1 }); // Tin mới lưu lên đầu
        return res.json({ status: "success", data: bookmarks });
    } catch (error) {
        console.error("Lỗi lấy danh sách bookmark:", error.message);
        return res.status(500).json({ status: "error", message: "Không thể tải danh sách đã lưu" });
    }
}; 
exports.deleteBookmark = async (req, res) => {
    try {
        const bookmarkId = req.params.id;
        const deletedBookmark = await Bookmark.findByIdAndDelete(bookmarkId);
        if (!deletedBookmark) {
            return res.status(404).json({ status: "error", message: "Không tìm thấy bookmark để xóa" });
        }
        return res.json({ status: "success", message: "Đã xóa bookmark thành công!" });
    } catch (error) {
        console.error("Lỗi xóa bookmark:", error.message);
        return res.status(500).json({ status: "error", message: "Không thể xóa bookmark lúc này" });
    }
};