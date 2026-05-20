// src/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware kiểm tra xem token gửi lên có phải là của Admin không
exports.isAdmin = async (req, res, next) => {
    try {
        // Lấy token từ header (Bearer Token)
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ status: "error", message: "Không tìm thấy mã xác thực!" });
        }

        // Giải mã token để lấy userId
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Tìm user trong database
        const user = await User.findById(decoded.id);
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ status: "error", message: "Lỗi bảo mật: Bro không có quyền Admin!" });
        }

        // Đúng là Admin, cho phép đi tiếp vào hàm xử lý chức năng
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ status: "error", message: "Mã xác thực hết hạn hoặc không hợp lệ!" });
    }
};