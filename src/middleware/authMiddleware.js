// middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/user');

exports.isAdmin = async (req, res, next) => {
    try {
        // Lấy token từ chuỗi "Bearer <token>" gửi từ Android lên
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ status: "error", message: "Không tìm thấy mã xác thực!" });
        }

        // Giải mã token (JWT_SECRET lấy từ file .env của bro)
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
        
        // Tìm user trong db và check role xem có phải admin không
        const user = await User.findById(decoded.id);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ status: "error", message: "Từ chối: Bro không có quyền Admin!" });
        }

        req.user = user; // Lưu thông tin user vào request để dùng nếu cần
        next(); // Hợp lệ, cho phép đi tiếp vào controller
    } catch (error) {
        return res.status(401).json({ status: "error", message: "Mã xác thực không hợp lệ hoặc đã hết hạn!" });
    }
};