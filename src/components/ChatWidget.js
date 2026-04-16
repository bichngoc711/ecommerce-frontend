import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../services/api';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Xin chào! Tôi là trợ lý AI. Hỏi tôi về sản phẩm, khuyến mãi hoặc cần tư vấn gì nhé!' }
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
      const userId = localStorage.getItem('userId') || '80175';
      const res = await aiAPI.chat(input, userId);
      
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

  const quickQuestions = [
    'Có khuyến mãi gì không?',
    'Tôi muốn mua laptop',
    'Gợi ý sản phẩm cho tôi',
    'Giày Nike'
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition z-50"
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {isOpen && (
        <div className="fixed bottom-20 right-4 w-96 h-[500px] bg-white rounded-lg shadow-xl flex flex-col z-40 border">
          <div className="bg-blue-600 text-white px-4 py-3 rounded-t-lg">
            <h3 className="font-bold">🤖 Trợ lý AI</h3>
            <p className="text-xs opacity-90">Hỏi tôi bất cứ điều gì</p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-lg ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-white border rounded-bl-none shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                  
                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <p className="text-xs font-medium">🎯 Gợi ý:</p>
                      {msg.recommendations.map((rec, j) => (
                        <div key={j} className="text-xs bg-gray-50 p-2 rounded">
                          <span className="font-medium">{rec.name}</span>
                          {rec.price && <span className="text-blue-600 ml-2">${rec.price}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border rounded-lg p-3">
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
            <div className="px-4 py-2 border-t bg-white">
              <div className="flex flex-wrap gap-1">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-full"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          <form onSubmit={sendMessage} className="border-t p-3 flex gap-2 bg-white rounded-b-lg">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi..."
              className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 disabled:opacity-50"
            >
              Gửi
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatWidget;