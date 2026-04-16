import React, { useEffect, useState } from 'react';
import { authAPI, orderAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');
  const [selectedOrder, setSelectedOrder] = useState(null); // State cho modal chi tiết
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: ''
  });
  const [editMode, setEditMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    fetchOrders();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await authAPI.profile();
      const userData = res.data.user;
      setUser(userData);
      setFormData({
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        phone: userData.phone || '',
        address: userData.address || '',
        city: userData.city || '',
        state: userData.state || '',
        postal_code: userData.postal_code || '',
        country: userData.country || 'Vietnam'
      });
    } catch (err) {
      console.error('Error:', err);
      navigate('/login');
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getMyOrders();
      console.log('Orders response:', res.data);
      
      if (res.data.orders) {
        setOrders(res.data.orders);
      } else if (Array.isArray(res.data)) {
        setOrders(res.data);
      } else if (res.data.results) {
        setOrders(res.data.results);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async () => {
    try {
      await authAPI.updateProfile(formData);
      alert('✅ Cập nhật thông tin thành công!');
      setEditMode(false);
      fetchProfile();
    } catch (err) {
      alert('❌ Lỗi cập nhật thông tin');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: '⏳ Chờ xác nhận', color: 'bg-yellow-100 text-yellow-800' },
      confirmed: { label: '✅ Đã xác nhận', color: 'bg-blue-100 text-blue-800' },
      processing: { label: '🔄 Đang xử lý', color: 'bg-purple-100 text-purple-800' },
      shipped: { label: '🚚 Đang giao', color: 'bg-orange-100 text-orange-800' },
      delivered: { label: '📦 Đã giao', color: 'bg-green-100 text-green-800' },
      cancelled: { label: '❌ Đã hủy', color: 'bg-red-100 text-red-800' }
    };
    return statusMap[status] || { label: status, color: 'bg-gray-100 text-gray-800' };
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Hàm xem chi tiết đơn hàng
  const viewOrderDetail = (order) => {
    setSelectedOrder(order);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Tài khoản của tôi</h1>
      
      {/* Tabs */}
      <div className="border-b mb-6">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 font-medium transition ${
              activeTab === 'profile'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            👤 Thông tin cá nhân
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 font-medium transition ${
              activeTab === 'orders'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            📦 Lịch sử đơn hàng {orders.length > 0 && `(${orders.length})`}
          </button>
        </nav>
      </div>

      {/* Tab Profile */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Thông tin cá nhân</h2>
            {!editMode && (
              <button onClick={() => setEditMode(true)} className="text-blue-600 hover:underline">
                ✏️ Chỉnh sửa
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-600 text-sm mb-1">Email</label>
              <input type="email" value={user?.email || ''} disabled className="w-full border rounded px-3 py-2 bg-gray-50" />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Username</label>
              <input type="text" value={user?.username || ''} disabled className="w-full border rounded px-3 py-2 bg-gray-50" />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Họ</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Tên</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Số điện thoại</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-gray-600 text-sm mb-1">Địa chỉ</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Thành phố</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Tỉnh/State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Mã bưu điện</label>
              <input
                type="text"
                name="postal_code"
                value={formData.postal_code}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
            <div>
              <label className="block text-gray-600 text-sm mb-1">Quốc gia</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                disabled={!editMode}
                className={`w-full border rounded px-3 py-2 ${!editMode ? 'bg-gray-50' : ''}`}
              />
            </div>
          </div>

          {editMode && (
            <div className="flex gap-3 mt-6">
              <button onClick={handleSaveProfile} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                💾 Lưu thay đổi
              </button>
              <button onClick={() => { setEditMode(false); fetchProfile(); }} className="border px-6 py-2 rounded hover:bg-gray-100">
                Hủy
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab Orders */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-6">📦 Lịch sử đơn hàng</h2>
          
          {orders.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p className="text-lg">😕 Chưa có đơn hàng nào</p>
              <button onClick={() => navigate('/products')} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Mua sắm ngay →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => {
                const statusBadge = getStatusBadge(order.status);
                return (
                  <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex flex-wrap justify-between items-start mb-3">
                      <div>
                        <p className="font-medium text-lg">Đơn hàng #{order.order_number || order.id?.slice(-8).toUpperCase()}</p>
                        <p className="text-sm text-gray-500">{formatDate(order.created_at)}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusBadge.color}`}>
                        {statusBadge.label}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-3">
                      {order.items?.length || 0} sản phẩm
                    </div>
                    
                    <div className="flex flex-wrap justify-between items-center">
                      <span className="font-bold text-lg">{formatCurrency(order.total_amount)}</span>
                      <button 
                        onClick={() => viewOrderDetail(order)}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        Xem chi tiết →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Chi tiết đơn hàng */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold">Chi tiết đơn hàng</h2>
                <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
              </div>
              
              <div className="border-b pb-4 mb-4">
                <p className="font-medium">#{selectedOrder.order_number || selectedOrder.id?.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-gray-500">{formatDate(selectedOrder.created_at)}</p>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(selectedOrder.status).color}`}>
                  {getStatusBadge(selectedOrder.status).label}
                </span>
              </div>
              
              {/* Thông tin giao hàng */}
              {selectedOrder.shipping_info && (
                <div className="mb-4 p-3 bg-gray-50 rounded">
                  <h3 className="font-medium mb-2">📦 Địa chỉ giao hàng</h3>
                  <p className="text-sm">{selectedOrder.shipping_info.recipient_name}</p>
                  <p className="text-sm">{selectedOrder.shipping_info.phone}</p>
                  <p className="text-sm">{selectedOrder.shipping_info.address_line1}</p>
                  <p className="text-sm">{selectedOrder.shipping_info.city}, {selectedOrder.shipping_info.state} {selectedOrder.shipping_info.postal_code}</p>
                  <p className="text-sm">{selectedOrder.shipping_info.country}</p>
                </div>
              )}
              
              {/* Danh sách sản phẩm */}
              <div className="mb-4">
                <h3 className="font-medium mb-2">🛍️ Sản phẩm</h3>
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm border-b pb-2">
                        <div>
                          <p className="font-medium">{item.name || item.product_id}</p>
                          <p className="text-gray-500">SL: {item.quantity} x {formatCurrency(item.unit_price)}</p>
                        </div>
                        <p className="font-medium">{formatCurrency((item.unit_price || item.price || 0) * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Không có thông tin sản phẩm</p>
                )}
              </div>
              
              {/* Tổng kết */}
              <div className="border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span>Tạm tính:</span>
                  <span>{formatCurrency(selectedOrder.subtotal || selectedOrder.total_amount || 0)}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>Giảm giá:</span>
                  <span>-{formatCurrency(selectedOrder.discount_amount || 0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Phí vận chuyển:</span>
                  <span>{formatCurrency(selectedOrder.shipping_fee || 0)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t">
                  <span>Tổng cộng:</span>
                  <span>{formatCurrency(selectedOrder.total_amount || 0)}</span>
                </div>
              </div>
              
              <button onClick={() => setSelectedOrder(null)} className="w-full mt-6 bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;