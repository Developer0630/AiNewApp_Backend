const adminController = require('./adminController');
const axios = require('axios');
const Bookmark = require('../models/bookmark');
exports.summarize = async (req, res) => {
    try {
        const { title, description, url: articleUrl } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;
        
        // Kiểm tra trạng thái AI trước khi gọi API để tránh lãng phí request và giúp App Android hiển thị thông báo rõ ràng hơn
        if (!adminController.checkAiStatus()) {
            console.log("[ADMIN CONTROL] AI đang bị Admin khóa bảo trì.");
            return res.json({
                summary: "Hệ thống AI hiện đang tạm đóng bởi ban quản trị để bảo trì hạn ngạch.",
                difficulty: "Bảo trì", 
                tech_stack: ["Hệ thống"], 
                key_takeaway: "xem trực tiếp bài báo !"
            });
        }
        // Trước khi gọi AI, kiểm tra xem đã có phân tích nào cho URL này chưa để tiết kiệm request và tăng tốc độ phản hồi
        if (articleUrl) {
            const existingBookmark = await Bookmark.findOne({ url: articleUrl });
            if (existingBookmark && existingBookmark.ai_analysis) {
                console.log("Hàng có sẵn trong MongoDB! Trả về luôn, tốn 0 request Gemini.");
                // Trả về đúng cấu trúc Object JSON mà Android mong đợi
                return res.json(existingBookmark.ai_analysis);
            }
        }
        console.log("==> Đang dùng SIÊU PHẨM 2026: gemini-2.5-flash-lite để phân tích...");

        const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;

        // Prompt "bọc thép": Ép AI trả đúng cấu trúc bằng kỷ luật văn bản
        const prompt = `
        Bạn là một chuyên gia phân tích tin tức công nghệ. Hãy phân tích bài báo sau:
        Tiêu đề: ${title}
        Nội dung: ${description || "Không có mô tả"}

        Nhiệm vụ: Trả về một chuỗi JSON thuần túy bằng tiếng Việt. KHÔNG viết thêm bất kỳ từ giải thích nào trước hoặc sau JSON. KHÔNG bao bọc chuỗi trong ký tự viết mã \`\`\`json.
        
        Mẫu JSON bắt buộc phải khớp 100% cấu trúc này:
        {
          "summary": "Tóm tắt cốt lõi bài viết trong 3-4 câu ngắn gọn",
          "difficulty": "Dễ hoặc Trung bình hoặc Khó",
          "tech_stack": ["Liệt kê ngôn ngữ hoặc công cụ công nghệ xuất hiện"],
          "key_takeaway": "1 câu lời khuyên/giá trị cốt lõi nhất cho lập trình viên"
        }`;

        // Gửi request sạch, bỏ hoàn toàn generationConfig để tránh lỗi 400
        const response = await axios.post(url, {
            contents: [{
                parts: [{ text: prompt }]
            }]
        });

        if (response.data.candidates && response.data.candidates[0].content) {
            let responseText = response.data.candidates[0].content.parts[0].text;
            
            console.log("Dữ liệu thô từ AI:", responseText);

            // Tuyệt chiêu Regex dọn dẹp: Tìm và trích xuất đúng cặp dấu { ... } đầu tiên và cuối cùng
            // Đề phòng trường hợp AI "ngứa tay" vẫn chèn markdown tự động
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            
            if (jsonMatch) {
                const cleanJsonString = jsonMatch[0];
                const aiAnalysis = JSON.parse(cleanJsonString);
                
                console.log("=================== AI ĐÃ PHÂN TÍCH VÀ TRẢ LỜI JSON THÀNH CÔNG.===================");
                return res.json(aiAnalysis);
            } else {
                throw new Error("Không thể trích xuất JSON hợp lệ từ chuỗi của AI");
            }
        } else {
            return res.status(500).json({ error: "Dữ liệu từ Google trả về bị trống" });
        }

    } catch (error) {
        console.error("Lỗi AI Controller:", error.message);
        
        // Cứu cánh tối thượng: Trả về JSON chuẩn cấu trúc nếu luồng trên bị gãy
        // Giúp App Android hiển thị thông báo thay vì bị quay vòng loading/báo lỗi trắng
        return res.json({
            summary: "AI đang bận hoặc cấu trúc bài viết chưa đồng bộ để tóm tắt lúc này.AI đang bận bảo trì hạn ngạch (Gói Free). Bài viết cập nhật các xu hướng phát triển ứng dụng di động và tối ưu hóa trải nghiệm lập trình viên.",
            difficulty: "Chưa rõ",
            tech_stack: ["Tin tức"],
            key_takeaway: "Bro bấm trực tiếp vào bài để xem nguồn gốc chi tiết nha!"
        });
    }
};