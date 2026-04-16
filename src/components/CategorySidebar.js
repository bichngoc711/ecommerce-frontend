import React, { useEffect, useState } from 'react';
import axios from 'axios';

const CategorySidebar = ({ onSelectCategory, selectedCategory }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:8003/api/categories/');
      setCategories(res.data.results || res.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (catId) => {
    setExpanded(prev => ({ ...prev, [catId]: !prev[catId] }));
  };

  const renderCategory = (category, level = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expanded[category.id];
    const isSelected = selectedCategory === category.id;

    return (
      <li key={category.id} className="space-y-1">
        <div className="flex items-center">
          {hasChildren && (
            <button onClick={() => toggleExpand(category.id)} className="w-5 h-5 flex items-center justify-center text-gray-500">
              {isExpanded ? '▼' : '▶'}
            </button>
          )}
          <button
            onClick={() => onSelectCategory(category.id)}
            className={`flex-1 text-left px-2 py-1 rounded ml-1 ${
              isSelected ? 'bg-blue-100 text-blue-600 font-bold' : 'hover:bg-gray-100'
            }`}
            style={{ marginLeft: hasChildren ? '0' : '1.25rem' }}
          >
            {category.name}
            {category.product_count > 0 && (
              <span className="text-xs text-gray-500 ml-2">({category.product_count})</span>
            )}
          </button>
        </div>
        
        {hasChildren && isExpanded && (
          <ul className="ml-5 space-y-1 border-l border-gray-200 pl-2">
            {category.children.map(child => renderCategory(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  if (loading) return <div className="p-4">Đang tải danh mục...</div>;

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-bold text-lg mb-3">Danh mục</h3>
      <ul className="space-y-1">
        <li>
          <button
            onClick={() => onSelectCategory(null)}
            className={`w-full text-left px-2 py-1 rounded ${
              !selectedCategory ? 'bg-blue-100 text-blue-600 font-bold' : 'hover:bg-gray-100'
            }`}
          >
            Tất cả sản phẩm
          </button>
        </li>
        {categories.map(cat => renderCategory(cat))}
      </ul>
    </div>
  );
};

export default CategorySidebar;