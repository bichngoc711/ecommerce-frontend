import React, { useEffect, useState } from 'react';
import { aiAPI } from '../services/api';
import ProductCard from './ProductCard';

const RecommendSection = ({ userId }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [userId]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.recommend(6);
      setRecommendations(res.data.recommendations || []);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="my-8">
        <h2 className="text-2xl font-bold mb-4">🎯 Gợi ý cho bạn</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-300 h-32 rounded mb-2"></div>
              <div className="bg-gray-300 h-3 rounded w-3/4 mb-1"></div>
              <div className="bg-gray-300 h-3 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <div className="my-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">🎯 Gợi ý cho bạn</h2>
        <button 
          onClick={fetchRecommendations}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          🔄 Làm mới
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {recommendations.map((item, index) => (
          <div key={item.product_id || index} className="border rounded-lg p-3 hover:shadow-lg transition">
            <div className="h-32 bg-gray-100 rounded mb-2 flex items-center justify-center">
              <span className="text-4xl">🛍️</span>
            </div>
            <p className="font-medium text-sm truncate">{item.product_id}</p>
            <p className="text-xs text-gray-500 mt-1">{item.reason}</p>
            {item.score && (
              <div className="mt-2 flex items-center">
                <div className="flex-1 bg-gray-200 rounded-full h-1">
                  <div 
                    className="bg-green-500 h-1 rounded-full" 
                    style={{ width: `${Math.min(item.score * 100, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 ml-2">{Math.round(item.score * 100)}%</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendSection;