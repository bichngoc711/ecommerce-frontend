import React, { useState, useEffect } from 'react';
import { aiAPI, productAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const AIPage = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Xin chào! Tôi là trợ lý AI. Hỏi tôi về sản phẩm, khuyến mãi hoặc cần tư vấn gì nhé!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const res = await aiAPI.recommend(6);
      const recs = res.data.recommendations || [];
      
      const enrichedRecs = await Promise.all(
        recs.map(async (rec) => {
          try {
            const prodRes = await productAPI.getOne(rec.product_id);
            return { ...rec, name: prodRes.data.name, price: prodRes.data.price };
          } catch {
            return rec;
          }
        })
      );
      
      setRecommendations(enrichedRecs);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoadingRecs(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const userId = localStorage.getItem('userId') || '80175';
      const res = await aiAPI.chat(input, userId);
      
      const aiMsg = { 
        role: 'assistant', 
        content: res.data.response,
        recommendations: res.data.recommendations
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Xin lỗi, tôi đang gặp sự cố.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">🤖 Trợ lý AI</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow border">
            <div className="bg-blue-600 text-white px-4 py-3 rounded-t-lg">
              <h3 className="font-bold">💬 Chat với AI</h3>
            </div>
            
            <div className="h-96 overflow-y-auto p-4 bg-gray-50">
              {messages.map((msg, i) => (
                <div key={i} className={`mb-3 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block max-w-[80%] p-3 rounded-lg ${
                    msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white border'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    
                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs font-medium">🎯 Gợi ý:</p>
                        {msg.recommendations.map((rec, j) => (
                          <button
                            key={j}
                            onClick={() => navigate(`/product/${rec.product_id}`)}
                            className="block w-full text-left text-xs bg-gray-50 p-2 rounded"
                          >
                            <span className="font-medium">{rec.name}</span>
                            {rec.price && <span className="text-blue-600 ml-2">${rec.price}</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && <div className="text-gray-500">Đang trả lời...</div>}
            </div>
            
            <form onSubmit={sendMessage} className="border-t p-3 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Nhập câu hỏi..."
                className="flex-1 border rounded-full px-4 py-2"
                disabled={loading}
              />
              <button type="submit" disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded-full">
                Gửi
              </button>
            </form>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow border p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">🎯 Gợi ý cho bạn</h3>
            <button onClick={fetchRecommendations} className="text-blue-600 text-sm">🔄 Làm mới</button>
          </div>
          
          {loadingRecs ? (
            <div>Đang tải...</div>
          ) : (
            <div className="space-y-3">
              {recommendations.map((rec, i) => (
                <button
                  key={i}
                  onClick={() => navigate(`/product/${rec.product_id}`)}
                  className="block w-full text-left border rounded-lg p-3 hover:shadow-md"
                >
                  <p className="font-medium truncate">{rec.name}</p>
                  <p className="text-blue-600 font-bold">${rec.price}</p>
                  <p className="text-xs text-gray-500">{rec.reason}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIPage;