import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import ProductCard from "../components/ProductCard";
import { assets } from "../assets/assets";

const AllProducts = () => {
  const { products, searchQuery } = useAppContext();
  const [filteredProducts, setFilteredProducts] = useState([]);

  useEffect(() => {
    if (typeof searchQuery === 'string' && searchQuery.trim().length > 0) {
      setFilteredProducts(
        products.filter((product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()),
        ),
      );
    } else {
      setFilteredProducts(products);
    }
  }, [searchQuery, products]);

  const displayedProducts = filteredProducts.filter((product) => product.inStock);

  return (
    <div className="py-10 md:py-16 flex flex-col min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 bg-white/50 backdrop-blur-sm sticky top-[72px] py-4 z-10 border-b border-gray-100/50">
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-800 tracking-tight">
            All Products
          </h1>
          <p className="text-gray-500 mt-2 text-sm md:text-base">
            {typeof searchQuery === 'string' && searchQuery.trim().length > 0 
              ? `Showing results for "${searchQuery}"` 
              : "Discover our full collection of fresh, high-quality products."}
          </p>
          <div className="w-16 h-1 bg-primary rounded-full mt-4"></div>
        </div>
        <div className="bg-primary/5 px-4 py-2 rounded-lg border border-primary/10">
          <p className="text-sm font-medium text-primary">
            {displayedProducts.length} items available
          </p>
        </div>
      </div>

      {displayedProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 pb-20">
          {displayedProducts.map((product, index) => (
            <ProductCard key={index} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center bg-gray-50/50 rounded-3xl border border-dashed border-gray-200 shadow-sm mt-4">
          <div className="w-20 h-20 bg-white rounded-full shadow-sm flex items-center justify-center mb-6">
            <img src={assets.search_icon} className="w-8 h-8 opacity-40" alt="No results" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-3">No products found</h2>
          <p className="text-gray-500 max-w-md leading-relaxed">
            We couldn't find any products matching your search. Try checking your spelling or use more general terms.
          </p>
        </div>
      )}
    </div>
  );
};

export default AllProducts;
