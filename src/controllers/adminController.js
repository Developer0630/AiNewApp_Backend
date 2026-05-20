// controllers/adminController.js
const User = require('../models/User');
const Comment = require('../models/Comment'); // Đảm bảo bro đã tạo model Comment nhé

// Biến toàn cục lưu trạng thái bật/tắt AI (Nằm trong bộ nhớ RAM của server)
let isAiSystemEnabled = true;

// 📊 1. Hàm lấy số liệu thống kê hệ thống
exports.getSystemStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalComments = await Comment.countDocuments();
        res.status(200).json({
            status: "success",
            data: { totalUsers, totalComments, isAiSystemEnabled }
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

// 🔌 2. Hàm gạt công tắc Bật/Tắt AI khẩn cấp
exports.toggleAiSystem = (req, res) => {
    isAiSystemEnabled = !isAiSystemEnabled; // Đảo trạng thái true <-> false
    console.log(`[ADMIN CONTROL] Hệ thống AI vừa đổi trạng thái sang: ${isAiSystemEnabled}`);
    res.status(200).json({
        status: "success",
        message: `Đã ${isAiSystemEnabled ? 'BẬT' : 'TẮT'} hệ thống AI thành công!`,
        isAiSystemEnabled
    });
};

// 🗑️ 3. Hàm xóa bình luận độc hại bằng ID
exports.deleteCommentByAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        await Comment.findByIdAndDelete(id);
        res.status(200).json({ status: "success", message: "Đã xóa bình luận khỏi hệ thống! 🎉" });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
exports.getAllComments = async (req, res) => {
    try {
        // Lấy hết comment, sắp xếp cái mới nhất lên đầu
        const comments = await Comment.find().sort({ createdAt: -1 });
        res.status(200).json({
            status: "success",
            data: comments
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
// 🌟 Hàm xuất trạng thái AI để file tóm tắt (hoặc server.js) gọi check
exports.checkAiStatus = () => isAiSystemEnabled;