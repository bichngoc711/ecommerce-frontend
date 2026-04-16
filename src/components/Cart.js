import React from 'react';
import { useNavigate } from 'react-router-dom';

const Cart = ({ cart, onUpdateQuantity, onRemoveItem, onClearCart }) => {
  const navigate = useNavigate();
  const items = cart?.cart?.items ? Object.values(cart.cart.items) : [];
  const summary = cart?.summary || {};

  if (items.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-500 mb-4">Giỏ hàng trống</p>
        <button 
          onClick={() => navigate('/products')}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Mua sắm ngay
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Sản phẩm ({items.length})</h2>
          <button 
            onClick={onClearCart}
            className="text-red-500 hover:text-red-700"
          >
            Xóa tất cả
          </button>
        </div>
        
        {items.map(item => (
          <div key={item.product_id} className="border rounded-lg p-4 mb-4 flex gap-4 bg-white">
            <img 
              src={item.image_url || 'https://via.placeholder.com/100'} 
              alt={item.name} 
              className="w-24 h-24 object-cover rounded"
            />
            <div className="flex-1">
              <h3 className="font-bold text-lg">{item.name}</h3>
              {item.attributes && Object.keys(item.attributes).length > 0 && (
                <p className="text-sm text-gray-500">
                  {Object.entries(item.attributes).map(([k, v]) => `${k}: ${v}`).join(', ')}
                </p>
              )}
              <p className="text-blue-600 font-bold mt-1">${item.unit_price}</p>
              <div className="flex items-center gap-3 mt-2">
                <button 
                  onClick={() => onUpdateQuantity(item.product_id, item.variant_id, item.quantity - 1)}
                  className="w-8 h-8 border rounded-full hover:bg-gray-100"
                >
                  -
                </button>
                <span className="w-8 text-center font-medium">{item.quantity}</span>
                <button 
                  onClick={() => onUpdateQuantity(item.product_id, item.variant_id, item.quantity + 1)}
                  className="w-8 h-8 border rounded-full hover:bg-gray-100"
                >
                  +
                </button>
                <button 
                  onClick={() => onRemoveItem(item.product_id, item.variant_id)}
                  className="ml-4 text-red-500 hover:text-red-700"
                >
                  🗑️ Xóa
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">${item.total_price}</p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="border rounded-lg p-6 h-fit bg-white">
        <h3 className="font-bold text-xl mb-4">Tổng đơn hàng</h3>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Tạm tính:</span>
            <span>${summary.subtotal?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Giảm giá:</span>
            <span className="text-green-600">-${summary.discount?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Phí vận chuyển:</span>
            <span>${summary.shipping_fee?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="border-t pt-3 flex justify-between font-bold text-lg">
            <span>Tổng cộng:</span>
            <span className="text-blue-600">${summary.total?.toFixed(2) || '0.00'}</span>
          </div>
        </div>
        
        {cart?.cart?.coupon_code && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
            <p className="text-green-700">
              🎉 Mã giảm giá <strong>{cart.cart.coupon_code}</strong> đã được áp dụng!
            </p>
          </div>
        )}
        
        <button 
          onClick={() => navigate('/checkout')}
          className="w-full bg-blue-600 text-white py-3 rounded-lg mt-6 font-bold hover:bg-blue-700 transition"
        >
          Tiến hành thanh toán
        </button>
        
        <button 
          onClick={() => navigate('/products')}
          className="w-full border border-blue-600 text-blue-600 py-3 rounded-lg mt-3 font-bold hover:bg-blue-50 transition"
        >
          Tiếp tục mua sắm
        </button>
      </div>
    </div>
  );
};

export default Cart;