import React from 'react';
import ProductCard from './ProductCard';

const ProductList = ({ products, loading, onAddToCart }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="border rounded-lg p-4 animate-pulse">
            <div className="bg-gray-300 h-48 rounded mb-4"></div>
            <div className="bg-gray-300 h-4 rounded w-3/4 mb-2"></div>
            <div className="bg-gray-300 h-4 rounded w-1/2 mb-4"></div>
            <div className="bg-gray-300 h-8 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-10 text-gray-500">
        <p className="text-xl">Không có sản phẩm nào</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {products.map(product => (
        <ProductCard 
          key={product.id} 
          product={product} 
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
};

export default ProductList;