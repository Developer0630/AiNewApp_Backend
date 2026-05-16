require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const axios = require('axios');
const RSSParser = require('rss-parser');
const { GoogleGenAI } = require('@google/genai');
const parser = new RSSParser();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});
const app = express();

// Middleware
app.use(cors()); // Cho phép gọi API từ bên ngoài (Android)
app.use(express.json()); // Đọc được dữ liệu JSON gửi lên
app.use(morgan('dev')); // Log các request ra terminal
app.use(express.json());

// Đường dẫn chạy thử
app.get('/', (req, res) => {
    res.json({ message: "Server Nodejs cho App News đã sẵn sàng!" });
});
app.get('/api/news', async (req, res) => {
    try {
        const category = req.query.category || 'general';
        const apiKey = process.env.GNEWS_API_KEY;

        console.log(`--- Đang lấy tin cho chuyên mục: ${category} ---`);

        let apiUrl = 'https://gnews.io/api/v4/top-headlines';
        let apiParams = {
            apikey: apiKey,
            lang: 'vi', // Có thể đổi thành 'en' cho tab lập trình nếu muốn tin chất lượng hơn
            max: 10
        };

        // LOGIC "CHỐT HẠ": Kiểm tra nếu là tab lập trình
        if (category === 'programming') {
            apiUrl = 'https://gnews.io/api/v4/search'; // Chuyển sang endpoint search
            apiParams.q = 'programming OR "software development" OR "coding"'; // Từ khóa tìm kiếm
        } else {
            apiParams.category = category;
        }

        const response = await axios.get(apiUrl, { params: apiParams });

        res.json({
            status: "success",
            total: response.data.totalArticles,
            data: response.data.articles 
        });

    } catch (error) {
        console.error("Lỗi Backend:", error.response ? error.response.data : error.message);
        res.status(500).json({ 
            status: "error", 
            message: "Không thể lấy tin tức từ Server" 
        });
    }
});
app.get('/api/news/technology', async (req, res) => {
    try {
        console.log("🚀 Đang tổng hợp tin công nghệ từ 3 nguồn...");

        // 1. Nguồn GNews (Category Technology)
        const gnewsPromise = axios.get(`https://gnews.io/api/v4/top-headlines?category=technology&apikey=${process.env.GNEWS_API_KEY}&lang=vi`);

        // 2. Nguồn Hacker News (Lấy 10 tin mới nhất)
        const hnIdsRes = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json');
        const hnPromises = hnIdsRes.data.slice(0, 10).map(id => 
            axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
        );

        // 3. Nguồn IT (RSS từ VnExpress Số Hóa hoặc Dev.to)
        const rssPromise = parser.parseURL('https://vnexpress.net/rss/so-hoa.rss');

        // Chờ tất cả các nguồn cùng trả về
        const [gnewsRes, rssRes, ...hnRes] = await Promise.all([
            gnewsPromise, 
            rssPromise, 
            ...hnPromises
        ]);

        // --- CHUẨN HÓA DỮ LIỆU (MAPPING) ---
        
        // Map GNews
        const gnewsData = gnewsRes.data.articles.map(a => ({
            title: a.title,
            description: a.description,
            url: a.url,
            image: a.image,
            source: "GNews"
        }));

        // Map RSS (VnExpress)
        const rssData = rssRes.items.slice(0, 10).map(item => ({
            title: item.title,
            description: item.contentSnippet,
            url: item.link,
            image: item.enclosure ? item.enclosure.url : null,
            source: "VnExpress IT"
        }));

        // Map Hacker News
        const hnData = hnRes.map(r => ({
            title: r.data.title,
            description: `By: ${r.data.by} - ${r.data.score} points`,
            url: r.data.url || `https://news.ycombinator.com/item?id=${r.data.id}`,
            image: null,
            source: "Hacker News"
        }));

        // 4. Gộp và trộn dữ liệu (Shuffle)
        const allNews = [...gnewsData, ...rssData, ...hnData].sort(() => Math.random() - 0.5);

        res.json({
            status: "success",
            data: allNews
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ status: "error", message: "Lỗi tổng hợp tin tức" });
    }
});
app.post('/api/summarize', async (req, res) => {
    try {
        const { title, description } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        console.log("==> Đang dùng SIÊU PHẨM 2026: gemini-2.5-flash...");

        // Dùng đúng URL v1 và tên model từ danh sách của bro
        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;

        const response = await axios.post(url, {
            contents: [{
                parts: [{
                    text: `Hãy tóm tắt bài báo sau bằng tiếng Việt (3-4 câu ngắn gọn):\nTiêu đề: ${title}\nNội dung: ${description || "Không có mô tả"}`
                }]
            }]
        });

        if (response.data.candidates && response.data.candidates[0].content) {
            const summary = response.data.candidates[0].content.parts[0].text;
            console.log("AI ĐÃ TRẢ LỜI.");
            res.json({ summary: summary });
        } else {
            res.status(500).json({ error: "Dữ liệu trống" });
        }

    } catch (error) {
        if (error.response) {
            console.error("Lỗi Google:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.error("Lỗi:", error.message);
        }
        res.status(500).json({ error: "AI đang bận" });
    }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(` Server đang chạy tại: http://localhost:${PORT}`);
});