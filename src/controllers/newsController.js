const axios = require('axios');
const RSSParser = require('rss-parser');
const parser = new RSSParser();

exports.getNews = async (req, res) => {
    try {
        const category = req.query.category || 'general';
        const apiKey = process.env.GNEWS_API_KEY;

        console.log(`--- Đang lấy tin cho chuyên mục: ${category} ---`);

        let apiUrl = 'https://gnews.io/api/v4/top-headlines';
        let apiParams = {
            apikey: apiKey,
            lang: 'vi', 
            max: 10
        };

        // LOGIC "CHỐT HẠ": Kiểm tra nếu là tab lập trình
        if (category === 'programming') {
            apiUrl = 'https://gnews.io/api/v4/search'; 
            apiParams.q = 'programming OR "software development" OR "coding"'; 
        } else {
            apiParams.category = category;
        }

        const response = await axios.get(apiUrl, { params: apiParams });

        return res.json({
            status: "success",
            total: response.data.totalArticles,
            data: response.data.articles 
        });

    } catch (error) {
        console.error("Lỗi Backend (News Controller):", error.response ? error.response.data : error.message);
        return res.status(500).json({ 
            status: "error", 
            message: "Không thể lấy tin tức từ Server" 
        });
    }
};

// Logic tìm kiếm tin tức theo từ khóa tùy ý (Tab Search)
exports.searchNews = async (req, res) => {
    try {
        const query = req.query.q;
        const apiKey = process.env.GNEWS_API_KEY;

        if (!query) {
            return res.status(400).json({ status: "error", message: "Từ khóa tìm kiếm không được để trống" });
        }

        console.log(` Đang tìm kiếm với từ khóa: ${query}`);

        const response = await axios.get('https://gnews.io/api/v4/search', {
            params: {
                q: query,
                apikey: apiKey,
                lang: 'vi',
                max: 10
            }
        });

        return res.json({
            status: "success",
            total: response.data.totalArticles,
            data: response.data.articles
        });

    } catch (error) {
        console.error("Lỗi tại News Controller (Search):", error.message);
        return res.status(500).json({ status: "error", message: "Không thể tìm kiếm lúc này" });
    }
};