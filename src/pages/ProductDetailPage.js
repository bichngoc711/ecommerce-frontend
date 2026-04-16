import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, cartAPI } from '../services/api';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      console.log('Fetching product with ID:', id);
      const res = await productAPI.getOne(id);
      console.log('Product data:', res.data);
      setProduct(res.data);
      if (res.data.variants?.length > 0) {
        setSelectedVariant(res.data.variants[0].id);
      }
    } catch (err) {
      console.error('Error fetching product:', err);
      alert('Không thể tải thông tin sản phẩm!');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Vui lòng đăng nhập để thêm vào giỏ hàng!');
      navigate('/login');
      return;
    }

    if (!product || !product.id) {
      alert('Không tìm thấy thông tin sản phẩm!');
      return;
    }

    const payload = {
      product_id: product.id,
      variant_id: selectedVariant,
      quantity: quantity
    };

    console.log('Adding to cart:', payload);
    setAddingToCart(true);

    try {
      const res = await cartAPI.add(payload);
      console.log('Cart response:', res.data);
      alert('✅ Đã thêm vào giỏ hàng!');
    } catch (err) {
      console.error('Cart error:', err);
      console.error('Response:', err.response?.data);
      console.error('Status:', err.response?.status);
      
      if (err.response?.status === 401) {
        alert('❌ Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else if (err.response?.status === 400) {
        alert('❌ Dữ liệu không hợp lệ: ' + JSON.stringify(err.response?.data));
      } else if (err.response?.status === 404) {
        alert('❌ Không tìm thấy sản phẩm trong giỏ hàng service!');
      } else {
        alert('❌ Lỗi: ' + (err.response?.data?.error || err.message));
      }
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-lg text-gray-500">😕 Không tìm thấy sản phẩm</p>
        <button onClick={() => navigate('/products')} className="mt-4 text-blue-600 hover:underline">
          ← Quay lại danh sách sản phẩm
        </button>
      </div>
    );
  }

  const currentPrice = selectedVariant 
    ? product.variants?.find(v => v.id === selectedVariant)?.price || product.price
    : product.price;

  const currentStock = selectedVariant
    ? product.variants?.find(v => v.id === selectedVariant)?.inventory_quantity || 0
    : product.inventory_quantity || 0;

  const isOutOfStock = currentStock <= 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-500">
        <button onClick={() => navigate('/')} className="hover:text-blue-600">Trang chủ</button>
        <span className="mx-2">/</span>
        <button onClick={() => navigate('/products')} className="hover:text-blue-600">Sản phẩm</button>
        <span className="mx-2">/</span>
        <span className="text-gray-700">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Hình ảnh */}
        <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
          {product.images && product.images[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-contain" />
          ) : (
            <span className="text-6xl">📦</span>
          )}
        </div>
        
        {/* Thông tin */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          <p className="text-gray-600 mb-2">SKU: {product.sku}</p>
          <p className="text-gray-600 mb-4">
            Trạng thái: {isOutOfStock ? (
              <span className="text-red-600 font-medium">Hết hàng</span>
            ) : (
              <span className="text-green-600 font-medium">Còn hàng ({currentStock})</span>
            )}
          </p>
          
          <div className="mb-4">
            {product.compare_at_price && product.compare_at_price > currentPrice ? (
              <>
                <span className="text-3xl font-bold text-red-600">${currentPrice}</span>
                <span className="text-gray-400 line-through ml-3">${product.compare_at_price}</span>
                <span className="ml-3 bg-red-100 text-red-600 px-2 py-1 rounded text-sm">
                  -{Math.round((1 - currentPrice/product.compare_at_price) * 100)}%
                </span>
              </>
            ) : (
              <span className="text-3xl font-bold text-blue-600">${currentPrice}</span>
            )}
          </div>
          
          <p className="text-gray-700 mb-6">{product.description || 'Chưa có mô tả cho sản phẩm này.'}</p>
          
          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="mb-6">
              <label className="font-bold block mb-2">Phiên bản:</label>
              <select
                value={selectedVariant || ''}
                onChange={(e) => setSelectedVariant(e.target.value)}
                className="border rounded px-4 py-2 w-full focus:ring-2 focus:ring-blue-500"
              >
                {product.variants.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.name} - ${v.price} ({v.inventory_quantity || 0} còn)
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {/* Số lượng */}
          <div className="mb-6">
            <label className="font-bold block mb-2">Số lượng:</label>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                disabled={isOutOfStock}
                className="w-10 h-10 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span className="w-12 text-center text-lg">{quantity}</span>
              <button 
                onClick={() => setQuantity(q => q + 1)}
                disabled={isOutOfStock}
                className="w-10 h-10 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          </div>
          
          {/* Nút thêm vào giỏ */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || isOutOfStock}
              className="flex-1 bg-blue-600 text-white py-3 rounded font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {addingToCart ? 'Đang thêm...' : isOutOfStock ? 'Hết hàng' : '🛒 Thêm vào giỏ hàng'}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={addingToCart || isOutOfStock}
              className="flex-1 bg-orange-500 text-white py-3 rounded font-bold hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ⚡ Mua ngay
            </button>
          </div>
          
          {/* Danh mục & Thương hiệu */}
          <div className="mt-6 text-sm text-gray-500">
            {product.category_name && <p>Danh mục: {product.category_name}</p>}
            {product.brand_name && <p>Thương hiệu: {product.brand_name}</p>}
          </div>
          
          {/* Thông số kỹ thuật */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="mt-6 p-4 bg-gray-50 rounded">
              <h3 className="font-bold mb-3">📋 Thông số kỹ thuật:</h3>
              <dl className="grid grid-cols-2 gap-2">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <React.Fragment key={key}>
                    <dt className="text-gray-600">{key}:</dt>
                    <dd className="font-medium">{value}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;