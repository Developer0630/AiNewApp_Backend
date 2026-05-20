require('dotenv').config();
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        console.log("Dữ liệu đăng ký nhận được:", req.body);
        const { username, email, password, role, adminCode } = req.body;

        const SUPER_SECRET_ADMIN_KEY = "NYZORA_ADMIN_2026"; 
        let finalRole = "user"; 

        if (role === "admin") {
            if (adminCode === SUPER_SECRET_ADMIN_KEY) {
                finalRole = "admin";
            } else {
                return res.status(400).json({
                    status: "error",
                    message: "Mã bí mật Admin không chính xác! Không thể cấp quyền."
                });
            }
        }

        
        const newUser = await User.create({
            username,
            email,
            password: password, 
            role: finalRole 
        });

        return res.status(201).json({
            status: "success",
            message: finalRole === "admin" ? "Đăng ký tài khoản Admin thành công!" : "Đăng ký tài khoản thành công!",
            data: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
}

exports.login = async (req, res) => {
    try {
        console.log("Dữ liệu đăng nhập nhận được:", req.body);
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ status: "error", message: "Email không tồn tại!" });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ status: "error", message: "Mật khẩu không đúng!" });
        }
        
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        
        // 🌟 FIX CHÍ MẠNG: Trả thêm trường role về cho Android bóc tách
        res.status(200).json({
            status: "success",
            message: "Đăng nhập thành công!",
            token: token,
            user: { 
                id: user._id, 
                username: user.username, 
                email: user.email,
                role: user.role || "user" // Trả về role lưu trong DB, nếu không có mặc định là user
            }
        });
    } catch (error) {
        console.error("Lỗi đăng nhập:", error.message);
        res.status(500).json({ status: "error", message: "Đăng nhập thất bại, thử lại sau!" });
    }
}