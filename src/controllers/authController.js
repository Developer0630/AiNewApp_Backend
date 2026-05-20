require('dotenv').config();
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    try {
        const {username, email, password} = req.body;
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ status: "error", message: "Email đã tồn tại!" });
        }
        user = new User({ username, email, password });
        await user.save();
        res.status(201).json({ status: "success", message: "Đăng ký thành công!" });
    } catch (error) {
        console.error("Lỗi đăng ký:", error.message);
        res.status(500).json({ status: "error", message: "Đăng ký thất bại, thử lại sau!" });
    }
}

exports.login = async (req, res) => {
    try {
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
        res.status(200).json({
            status: "success",
            message: "Đăng nhập thành công!",
            token: token,
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
        console.error("Lỗi đăng nhập:", error.message);
        res.status(500).json({ status: "error", message: "Đăng nhập thất bại, thử lại sau!" });
    }
}