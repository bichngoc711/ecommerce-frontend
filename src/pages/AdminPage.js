import React, { useEffect, useState } from 'react';
import { productAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const AdminPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    inventory_quantity: '10',
    description: '',
    category_id: '',
    brand_id: ''
  });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    checkAdmin();
    fetchProducts();
    fetchCategories();
    fetchBrands();
  }, []);

  const checkAdmin = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role !== 'admin') {
      alert('Bạn không có quyền truy cập trang Admin!');
      navigate('/');
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ limit: 100, _t: Date.now() });
      if (res.data.results) {
        setProducts(res.data.results);
      } else if (Array.isArray(res.data)) {
        setProducts(res.data);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await productAPI.getCategories();
      setCategories(res.data.results || []);
    } catch (err) {
      console.error('Error:', err);
    }
  };

  const fetchBrands = () => {
    setBrands([
      { id: '60ecc57f-a671-47f8-800e-e5b9ebdc81b1', name: 'Apple' },
      { id: 'ee4232ca-7ce3-41ac-9351-f6785682fb0b', name: 'Samsung' },
      { id: 'd591671b-e0be-44e7-95e9-5270308688a8', name: 'Nike' },
      { id: 'cc364844-4c1b-4e62-86ef-4a74ff308dcf', name: 'Adidas' },
      { id: '3cb95013-3404-44c0-921c-b38b4bf16534', name: 'Dell' },
      { id: '690725e8-7d8e-47f4-87a3-553662676676', name: 'Sony' },
    ]);
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Tạo object chỉ với các field có giá trị
  const productData = {
    sku: `SKU-${Date.now()}`,
    name: formData.name,
    price: parseFloat(formData.price),
    status: 'active'
  };
  
  // Chỉ thêm inventory_quantity nếu > 0
  if (formData.inventory_quantity && parseInt(formData.inventory_quantity) > 0) {
    productData.inventory_quantity = parseInt(formData.inventory_quantity);
  }
  
  // Chỉ thêm description nếu không rỗng
  if (formData.description && formData.description.trim()) {
    productData.description = formData.description.trim();
  }
  
  // Chỉ thêm category_id nếu được chọn
  if (formData.category_id && formData.category_id !== '') {
    productData.category_id = formData.category_id;
  }
  
  // Chỉ thêm brand_id nếu được chọn
  if (formData.brand_id && formData.brand_id !== '') {
    productData.brand_id = formData.brand_id;
  }

  console.log('Sending to backend:', JSON.stringify(productData));

  try {
    let res;
    if (editingProduct) {
      const updateData = {
        price: productData.price,
        inventory_quantity: productData.inventory_quantity,
        description: productData.description
      };
      if (productData.category_id) updateData.category_id = productData.category_id;
      if (productData.brand_id) updateData.brand_id = productData.brand_id;
      
      res = await productAPI.update(editingProduct.id, updateData);
      alert('✅ Cập nhật sản phẩm thành công!');
    } else {
      res = await productAPI.create(productData);
      alert('✅ Thêm sản phẩm thành công!');
    }
    
    console.log('Backend response:', res.data);
    setShowModal(false);
    resetForm();
    fetchProducts();
  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
    alert('❌ Lỗi: ' + JSON.stringify(err.response?.data || err.message));
  }
};

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa sản phẩm "${name}"?`)) return;
    
    try {
      await productAPI.delete(id);
      alert('✅ Đã xóa!');
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      alert('❌ Lỗi xóa: ' + (err.response?.data?.detail || 'Không thể xóa'));
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      inventory_quantity: product.inventory_quantity || '10',
      description: product.description || '',
      category_id: product.category_id || '',
      brand_id: product.brand_id || ''
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      price: '',
      inventory_quantity: '10',
      description: '',
      category_id: '',
      brand_id: ''
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">📊 Quản lý sản phẩm</h1>
        <div className="flex gap-2">
          <button onClick={fetchProducts} className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600">
            🔄 Làm mới
          </button>
          <button onClick={() => { resetForm(); setShowModal(true); }} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
            ➕ Thêm sản phẩm
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">SKU</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Giá</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tồn</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-8 text-gray-500">Chưa có sản phẩm</td></tr>
            ) : (
              products.map(product => (
                <tr key={product.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-mono">{product.sku}</td>
                  <td className="px-4 py-3 font-medium">{product.name}</td>
                  <td className="px-4 py-3 text-blue-600 font-bold">${product.price}</td>
                  <td className="px-4 py-3">{product.inventory_quantity || 0}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleEdit(product)} className="text-blue-600 hover:text-blue-800 mr-3">✏️</button>
                    <button onClick={() => handleDelete(product.id, product.name)} className="text-red-600 hover:text-red-800">🗑️</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingProduct ? '✏️ Sửa' : '➕ Thêm mới'}</h2>
            
            <form onSubmit={handleSubmit} className="space-y-3">
              {!editingProduct && (
                <p className="text-xs text-gray-500">SKU sẽ tự động tạo</p>
              )}
              <input 
                type="text" 
                placeholder="Tên sản phẩm *" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                className="w-full border rounded px-3 py-2" 
                required 
                disabled={!!editingProduct}
              />
              <input 
                type="number" 
                step="0.01" 
                placeholder="Giá ($) *" 
                value={formData.price} 
                onChange={e => setFormData({...formData, price: e.target.value})} 
                className="w-full border rounded px-3 py-2" 
                required 
              />
              <input 
                type="number" 
                placeholder="Tồn kho" 
                value={formData.inventory_quantity} 
                onChange={e => setFormData({...formData, inventory_quantity: e.target.value})} 
                className="w-full border rounded px-3 py-2" 
              />
              <textarea 
                placeholder="Mô tả" 
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})} 
                className="w-full border rounded px-3 py-2" 
                rows="2" 
              />
              <select 
                value={formData.category_id} 
                onChange={e => setFormData({...formData, category_id: e.target.value})} 
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Chọn danh mục</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
              <select 
                value={formData.brand_id} 
                onChange={e => setFormData({...formData, brand_id: e.target.value})} 
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Chọn thương hiệu</option>
                {brands.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
              </select>
              <div className="flex gap-2 pt-3">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                  {editingProduct ? '💾 Cập nhật' : '➕ Thêm'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="border px-4 py-2 rounded hover:bg-gray-100">
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;