import React, { useEffect, useState } from 'react';
import { cartAPI, productAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State lưu danh sách sản phẩm ĐÃ ĐƯỢC CHỌN (lưu product_id)
  const [selectedItems, setSelectedItems] = useState(new Set());
  
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [navigate]);

  const fetchCart = async () => {
    try {
      const res = await cartAPI.get();
      const cartData = res.data;
      
      // Lấy thông tin sản phẩm từ Product Service
      const items = cartData.cart?.items ? Object.values(cartData.cart.items) : [];
      
      for (let item of items) {
        try {
          const prodRes = await productAPI.getOne(item.product_id);
          item.name = prodRes.data.name;
          item.unit_price = prodRes.data.price;
          item.total_price = prodRes.data.price * item.quantity;
        } catch (e) {
          console.error('Error fetching product:', e);
        }
      }
      
      setCart(cartData);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // --- XỬ LÝ CHECKBOX ---
  const toggleSelect = (productId) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedItems(newSelected);
  };

  const toggleSelectAll = () => {
    if (!cart) return;
    const items = cart.cart?.items ? Object.values(cart.cart.items) : [];
    
    if (selectedItems.size === items.length) {
      setSelectedItems(new Set()); // Bỏ chọn tất cả
    } else {
      setSelectedItems(new Set(items.map(item => item.product_id))); // Chọn tất cả
    }
  };

  // --- TÍNH TOÁN GIÁ TIỀN CHỈ CHO SẢN PHẨM ĐƯỢC CHỌN ---
  const calculateSelectedTotals = () => {
    if (!cart) return { subtotal: 0, total: 0 };
    
    const items = cart.cart?.items ? Object.values(cart.cart.items) : [];
    const discount = cart.summary?.discount || 0;
    
    let subtotal = 0;
    items.forEach(item => {
      if (selectedItems.has(item.product_id)) {
        subtotal += item.unit_price * item.quantity;
      }
    });
    
    // Logic giảm giá: Chỉ áp dụng nếu có sản phẩm được chọn (hoặc áp dụng toàn bộ, tùy bạn)
    // Ở đây tạm tính giảm giá nếu subtotal > 0 (giả sử coupon áp dụng cho đơn hàng)
    const totalDiscount = subtotal > 0 ? discount : 0;
    const total = Math.max(0, subtotal - totalDiscount);
    
    return { subtotal, total, discount: totalDiscount };
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      await removeItem(productId);
      return;
    }
    try {
      await cartAPI.update(productId, { quantity });
      fetchCart();
    } catch (err) {
      alert('Lỗi cập nhật số lượng');
    }
  };

  const removeItem = async (productId) => {
    try {
      await cartAPI.remove(productId);
      // Xóa khỏi danh sách selected nếu có
      if (selectedItems.has(productId)) {
        const newSelected = new Set(selectedItems);
        newSelected.delete(productId);
        setSelectedItems(newSelected);
      }
      fetchCart();
    } catch (err) {
      alert('Lỗi xóa sản phẩm');
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Xóa toàn bộ giỏ hàng?')) return;
    try {
      await cartAPI.clear();
      setSelectedItems(new Set());
      fetchCart();
    } catch (err) {
      alert('Lỗi xóa giỏ hàng');
    }
  };

  // Chuyển sang trang thanh toán
  const handleCheckout = () => {
    if (selectedItems.size === 0) {
      alert('Vui lòng chọn ít nhất một sản phẩm để thanh toán!');
      return;
    }
    
    // Lấy danh sách sản phẩm được chọn để gửi sang trang thanh toán
    const items = cart.cart?.items ? Object.values(cart.cart.items) : [];
    const selectedProducts = items.filter(item => selectedItems.has(item.product_id));
    
    // Lưu vào state hoặc truyền qua URL (ở đây dùng localStorage đơn giản)
    localStorage.setItem('checkoutItems', JSON.stringify(selectedProducts));
    localStorage.setItem('checkoutSummary', JSON.stringify(calculateSelectedTotals()));
    
    navigate('/checkout');
  };

  if (loading) return <div className="container mx-auto px-4 py-8">Đang tải...</div>;
  if (!cart) return <div className="container mx-auto px-4 py-8">Giỏ hàng trống</div>;

  const items = cart.cart?.items ? Object.values(cart.cart.items) : [];
  const { subtotal, total, discount } = calculateSelectedTotals();
  const allSelected = items.length > 0 && selectedItems.size === items.length;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Giỏ hàng</h1>
      
      {items.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 mb-4">Giỏ hàng trống</p>
          <button onClick={() => navigate('/')} className="bg-blue-600 text-white px-6 py-2 rounded">
            Mua sắm ngay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* DANH SÁCH SẢN PHẨM */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="w-5 h-5 text-blue-600"
                />
                <span className="font-bold">Chọn tất cả ({items.length} sản phẩm)</span>
              </label>
            </div>

            <div className="space-y-3">
              {items.map(item => (
                <div key={item.product_id} className="bg-white border rounded-lg p-4 flex items-center gap-4">
                  {/* CHECKBOX */}
                  <input 
                    type="checkbox" 
                    checked={selectedItems.has(item.product_id)}
                    onChange={() => toggleSelect(item.product_id)}
                    className="w-5 h-5 text-blue-600"
                  />
                  
                  {/* THÔNG TIN SẢN PHẨM */}
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-gray-600">${item.unit_price}</p>
                  </div>
                  
                  {/* SỐ LƯỢNG */}
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="w-8 h-8 border rounded hover:bg-gray-100">-</button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="w-8 h-8 border rounded hover:bg-gray-100">+</button>
                  </div>
                  
                  {/* GIÁ */}
                  <p className="font-bold w-24 text-right">${item.unit_price * item.quantity}</p>
                  
                  {/* XÓA */}
                  <button onClick={() => removeItem(item.product_id)} className="text-red-500 hover:text-red-700">🗑️</button>
                </div>
              ))}
            </div>
            
            <button onClick={clearCart} className="mt-4 text-red-500 hover:underline">Xóa tất cả</button>
          </div>
          
          {/* THANH TOÁN */}
          <div className="bg-white border rounded-lg p-6 h-fit shadow">
            <h3 className="font-bold text-xl mb-4">Tổng đơn hàng</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Tạm tính ({selectedItems.size} sản phẩm):</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Giảm giá:</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-lg">
                <span>Tổng cộng:</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            
            <button 
              onClick={handleCheckout}
              disabled={selectedItems.size === 0}
              className={`w-full mt-6 py-3 rounded font-bold text-white transition ${
                selectedItems.size === 0 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              Thanh toán ({selectedItems.size} sản phẩm)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;