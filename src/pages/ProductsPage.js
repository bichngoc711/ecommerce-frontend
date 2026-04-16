import React, { useEffect, useState, useCallback } from 'react';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import CategorySidebar from '../components/CategorySidebar';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [sortBy, setSortBy] = useState('-created_at');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      
      // Phân trang - Django REST dùng 'page'
      if (currentPage > 1) {
        params.page = currentPage;
      }
      
      if (sortBy) {
        params.ordering = sortBy;
      }
      
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      
      if (search.trim()) {
        params.search = search;
      }
      
      console.log('Fetching with params:', params);
      
      const res = await productAPI.getAll(params);
      
      if (res.data.results) {
        setProducts(res.data.results);
        setTotalCount(res.data.count);
        // Django REST mặc định 20 items/page
        setTotalPages(Math.ceil(res.data.count / 20));
      } else {
        setProducts(Array.isArray(res.data) ? res.data : []);
        setTotalCount(Array.isArray(res.data) ? res.data.length : 0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setProducts([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [currentPage, sortBy, selectedCategory, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setSelectedCategory(null);
  };

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
    setSearch('');
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handleClearSearch = () => {
    setSearch('');
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Scroll lên đầu trang khi chuyển trang
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tạo mảng các trang để hiển thị
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
      } else if (currentPage >= totalPages - 2) {
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }
    
    return pages;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Sản phẩm</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <CategorySidebar 
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />
        </div>
        
        {/* Main content */}
        <div className="lg:col-span-3">
          {/* Search and Sort */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm kiếm sản phẩm..."
                  className="w-full border rounded px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {search && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>
              <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Tìm
              </button>
            </form>
            
            <select 
              value={sortBy}
              onChange={handleSortChange}
              className="border rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="-created_at">Mới nhất</option>
              <option value="price">Giá: Thấp đến cao</option>
              <option value="-price">Giá: Cao đến thấp</option>
              <option value="name">Tên: A-Z</option>
              <option value="-name">Tên: Z-A</option>
            </select>
          </div>
          
          {/* Active Filters */}
          {(selectedCategory || search) && (
            <div className="mb-4 flex flex-wrap gap-2">
              {selectedCategory && (
                <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  Danh mục đã chọn
                  <button onClick={() => handleCategorySelect(null)} className="ml-1 hover:text-blue-800">✕</button>
                </span>
              )}
              {search && (
                <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  Tìm kiếm: "{search}"
                  <button onClick={handleClearSearch} className="ml-1 hover:text-green-800">✕</button>
                </span>
              )}
            </div>
          )}
          
          {/* Products Grid */}
          {loading ? (
            <div className="text-center py-10">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Đang tải sản phẩm...</p>
            </div>
          ) : (
            <>
              <p className="mb-4 text-gray-600">
                Hiển thị {products.length} / {totalCount} sản phẩm
              </p>
              
              {products.length === 0 ? (
                <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-lg">
                  <p className="text-lg">😕 Không tìm thấy sản phẩm nào</p>
                  {(selectedCategory || search) && (
                    <button 
                      onClick={() => {
                        setSelectedCategory(null);
                        setSearch('');
                      }}
                      className="mt-4 text-blue-600 hover:underline"
                    >
                      Xóa bộ lọc
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  {/* Nút Previous */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    ← Trước
                  </button>
                  
                  {/* Nút trang đầu (nếu cần) */}
                  {currentPage > 3 && totalPages > 5 && (
                    <>
                      <button
                        onClick={() => handlePageChange(1)}
                        className="w-10 h-10 border rounded hover:bg-gray-100 transition"
                      >
                        1
                      </button>
                      <span className="px-2 text-gray-400">...</span>
                    </>
                  )}
                  
                  {/* Các nút số trang */}
                  {getPageNumbers().map(page => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-10 h-10 rounded transition ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'border hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  
                  {/* Nút trang cuối (nếu cần) */}
                  {currentPage < totalPages - 2 && totalPages > 5 && (
                    <>
                      <span className="px-2 text-gray-400">...</span>
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        className="w-10 h-10 border rounded hover:bg-gray-100 transition"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                  
                  {/* Nút Next */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Sau →
                  </button>
                </div>
              )}
              
              {/* Thông tin trang */}
              {totalPages > 1 && (
                <p className="text-center text-sm text-gray-500 mt-4">
                  Trang {currentPage} / {totalPages}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;