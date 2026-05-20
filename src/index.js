require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose'); // Thêm dòng này

const adminRoutes = require('./routes/adminRoutes');
const newsRoutes = require('./routes/newsRoutes');
const aiRoutes = require('./routes/aiRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes'); // Thêm dòng này
const authRoutes = require('./routes/authRoutes');
const commentRoutes = require('./routes/commentRoutes'); // Thêm dòng này
const app = express();
app.use(cors()); 
app.use(express.json()); 
app.use(morgan('dev')); 


// === KẾT NỐI MONGODB ===
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB đã kết nối thành công, database sẵn sàng!'))
    .catch(err => console.error('Lỗi kết nối MongoDB:', err.message));

app.get('/', (req, res) => {
    res.json({ message: "Server Nodejs cho App News đã sẵn sàng!" });
});

app.use('/api/auth', authRoutes); // Thêm route cho auth
app.use('/api', newsRoutes);
app.use('/api', aiRoutes);
app.use('/api', bookmarkRoutes);
app.use('/api', commentRoutes); // Thêm dòng này
app.use('/api/admin', adminRoutes);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});