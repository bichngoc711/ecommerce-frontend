import React, { useEffect, useState } from 'react';
import { productAPI, aiAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, aiRes] = await Promise.all([
          productAPI.getAll({ limit: 8 }),
          aiAPI.recommend(6).catch(() => ({ data: { recommendations: [] } }))
        ]);
        
        if (prodRes.data.results) {
          setProducts(prodRes.data.results);
        } else {
          setProducts(Array.isArray(prodRes.data) ? prodRes.data : []);
        }
        
        if (aiRes.data.recommendations) {
          setAiRecommendations(aiRes.data.recommendations);
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-8 mb-8">
        <h1 className="text-4xl font-bold mb-4">🛍️ Chào mừng đến với E-Shop</h1>
        <p className="text-xl mb-6">Mua sắm thông minh với AI - Khám phá sản phẩm phù hợp với bạn</p>
        <button onClick={() => navigate('/products')} className="bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100">
          Khám phá ngay →
        </button>
      </div>

      {aiRecommendations.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6">🤖 AI Gợi ý cho bạn</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {aiRecommendations.map((item, i) => (
              <div key={i} onClick={() => navigate(`/product/${item.product_id}`)} className="border rounded-lg p-3 text-center hover:shadow-lg cursor-pointer bg-white">
                <div className="text-4xl mb-2">🛍️</div>
                <p className="font-medium text-sm truncate">{item.name}</p>
                <p className="text-blue-600 font-bold">${item.price}</p>
                <p className="text-xs text-gray-500">{item.reason}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-2xl font-bold mb-6">🔥 Sản phẩm nổi bật</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;