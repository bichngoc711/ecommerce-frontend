import React from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI } from '../services/api';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      await cartAPI.add({ product_id: product.id, quantity: 1 });
      alert('✅ Đã thêm vào giỏ hàng!');
    } catch (err) {
      alert('❌ Lỗi khi thêm vào giỏ hàng');
    }
  };

  return (
    <div 
      onClick={() => navigate(`/product/${product.id}`)}
      className="border rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition bg-white cursor-pointer"
    >
      <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
        <span className="text-4xl">📦</span>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg truncate">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-2">{product.short_description || ''}</p>
        <div className="flex justify-between items-center">
          <span className="text-xl font-bold text-blue-600">${product.price}</span>
          <button 
            onClick={handleAddToCart}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;