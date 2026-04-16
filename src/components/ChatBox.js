import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../services/api';

const ChatBox = ({ onProductClick }) => {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: 'Xin chào! Tôi là trợ lý AI. Tôi có thể giúp bạn tìm sản phẩm, tư vấn mua sắm, hoặc trả lời thắc mắc.' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await aiAPI.chat(input);
      const aiMsg = { 
        role: 'assistant', 
        content: res.data.response,
        recommendations: res.data.recommendations
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Xin lỗi, tôi đang gặp sự cố. Vui lòng thử lại sau.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  const quickQuestions = [
    'Có sản phẩm nào đang giảm giá?',
    'Tôi muốn tìm laptop',
    'Phí vận chuyển bao nhiêu?',
    'Chính sách đổi trả?'
  ];

  return (
    <div className="border rounded-lg overflow-hidden bg-white shadow-lg">
      <div className="bg-blue-600 text-white px-4 py-3">
        <h3 className="font-bold">🤖 Trợ lý AI</h3>
        <p className="text-sm opacity-90">Hỏi tôi bất cứ điều gì về sản phẩm</p>
      </div>
      
      <div className="h-80 overflow-y-auto p-4 bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={`mb-3 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
            <div className={`inline-block max-w-xs p-3 rounded-lg ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white border rounded-bl-none shadow-sm'
            }`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
            
            {msg.recommendations && msg.recommendations.length > 0 && (
              <div className="mt-2 space-y-1">
                <p className="text-sm text-gray-600 font-medium">🎯 Gợi ý sản phẩm:</p>
                {msg.recommendations.map((rec, j) => (
                  <button
                    key={j}
                    onClick={() => onProductClick?.(rec.product_id)}
                    className="block w-full text-left text-sm bg-white border rounded p-2 hover:bg-gray-50"
                  >
                    <span className="font-medium">{rec.name || rec.product_id}</span>
                    {rec.price && <span className="text-blue-600 ml-2">${rec.price}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        
        {loading && (
          <div className="text-left mb-3">
            <div className="inline-block bg-white border rounded-lg p-3 shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {messages.length <= 1 && (
        <div className="px-4 py-2 border-t">
          <p className="text-xs text-gray-500 mb-2">Câu hỏi gợi ý:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleQuickQuestion(q)}
                className="text-xs bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full transition"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <form onSubmit={sendMessage} className="border-t p-3 flex gap-2 bg-white">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Nhập câu hỏi..."
          className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Gửi
        </button>
      </form>
    </div>
  );
};

export default ChatBox;