import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderAPI, cartAPI } from '../services/api';

const CheckoutPage = () => {
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [summary, setSummary] = useState({ subtotal: 0, discount: 0, total: 0 });
  const [shippingInfo, setShippingInfo] = useState({
    recipient_name: '',
    phone: '',
    address_line1: '',
    city: '',
    state: '',
    country: 'Vietnam',
    postal_code: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const items = JSON.parse(localStorage.getItem('checkoutItems') || '[]');
    const savedSummary = JSON.parse(localStorage.getItem('checkoutSummary') || '{}');
    
    if (items.length === 0) {
      alert('Không có sản phẩm nào để thanh toán!');
      navigate('/cart');
      return;
    }
    
    setCheckoutItems(items);
    setSummary(savedSummary);
    
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.username) {
      setShippingInfo(prev => ({
        ...prev,
        recipient_name: user.username
      }));
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async () => {
    if (!shippingInfo.recipient_name || !shippingInfo.phone || !shippingInfo.address_line1 || 
        !shippingInfo.city || !shippingInfo.country || !shippingInfo.postal_code) {
      alert('❌ Vui lòng điền đầy đủ thông tin giao hàng!');
      return;
    }

    setLoading(true);
    
    try {
      const orderData = {
        shipping_info: {
          recipient_name: shippingInfo.recipient_name,
          phone: shippingInfo.phone,
          address_line1: shippingInfo.address_line1,
          city: shippingInfo.city,
          state: shippingInfo.state || shippingInfo.city,
          country: shippingInfo.country,
          postal_code: shippingInfo.postal_code
        },
        payment_method: 'cod',
        items: checkoutItems.map(item => ({
          product_id: item.product_id,
          variant_id: item.variant_id || null,
          name: item.name,
          quantity: item.quantity,
          unit_price: item.unit_price
        }))
      };

      console.log('Creating order:', orderData);
      
      const res = await orderAPI.create(orderData);
      console.log('Order created:', res.data);
      
      try {
        await cartAPI.clear();
      } catch (e) {
        console.log('Clear cart error:', e);
      }
      
      localStorage.removeItem('checkoutItems');
      localStorage.removeItem('checkoutSummary');
      
      alert('🎉 Đặt hàng thành công! Cảm ơn bạn đã mua sắm.');
      navigate('/profile?tab=orders');
      
    } catch (err) {
      console.error('Order error:', err.response?.data || err.message);
      alert('❌ Lỗi đặt hàng: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Thanh toán</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">📦 Thông tin giao hàng</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Họ tên người nhận *</label>
                <input
                  type="text"
                  name="recipient_name"
                  value={shippingInfo.recipient_name}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  name="phone"
                  value={shippingInfo.phone}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Địa chỉ *</label>
                <input
                  type="text"
                  name="address_line1"
                  value={shippingInfo.address_line1}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Thành phố *</label>
                <input
                  type="text"
                  name="city"
                  value={shippingInfo.city}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tỉnh/State</label>
                <input
                  type="text"
                  name="state"
                  value={shippingInfo.state}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Quốc gia *</label>
                <input
                  type="text"
                  name="country"
                  value={shippingInfo.country}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mã bưu điện *</label>
                <input
                  type="text"
                  name="postal_code"
                  value={shippingInfo.postal_code}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Sản phẩm ({checkoutItems.length})</h2>
            {checkoutItems.map(item => (
              <div key={item.product_id} className="flex justify-between border-b py-3">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">SL: {item.quantity}</p>
                </div>
                <p className="font-bold">${(item.unit_price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 h-fit">
          <h2 className="text-xl font-bold mb-4">Tổng cộng</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Tạm tính:</span>
              <span>${summary.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Giảm giá:</span>
              <span>-${summary.discount.toFixed(2)}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>Tổng thanh toán:</span>
              <span>${summary.total.toFixed(2)}</span>
            </div>
          </div>
          
          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-3 rounded font-bold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;