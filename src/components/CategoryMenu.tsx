'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Category, api } from '@/lib/api';
import { ChevronDown } from 'lucide-react';

export default function CategoryMenu() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-100 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 py-4">
            <div className="h-6 bg-gray-300 rounded animate-pulse w-24"></div>
            <div className="h-6 bg-gray-300 rounded animate-pulse w-24"></div>
            <div className="h-6 bg-gray-300 rounded animate-pulse w-24"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-100 border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8 py-4">
          <Link
            href="/"
            className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
          >
            All Products
          </Link>
          {categories.map((category) => (
            <div key={category.id} className="relative group">
              <Link
                href={`/category/${category.id}`}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors flex items-center"
              >
                {category.name}
                <ChevronDown className="ml-1 h-4 w-4" />
              </Link>
              
              {/* Dropdown menu for subcategories could be added here */}
              <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="px-4 py-2 text-sm text-gray-500">
                  {category.description || `${category._count?.products || 0} products`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
