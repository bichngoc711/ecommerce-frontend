import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">E-Shop</Link>
        <div className="flex items-center space-x-4">
          <Link to="/products" className="hover:text-blue-200">Sản phẩm</Link>
          <Link to="/cart" className="hover:text-blue-200">🛒 Giỏ hàng</Link>
          
          {user ? (
            <>
              <Link to="/profile" className="hover:text-blue-200">👤 {user.username}</Link>
              <button 
                onClick={logout} 
                className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-200">Đăng nhập</Link>
              <Link to="/register" className="bg-white text-blue-600 px-3 py-1 rounded hover:bg-gray-100 transition">
                Đăng ký
              </Link>
            </>
          )}
          {user?.role === 'admin' && (
  <Link to="/admin" className="hover:text-blue-200">⚙️ Admin</Link>
)}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;