'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { User, Product, Order, api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Package, ShoppingCart, DollarSign, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingSellers: 0,
    pendingProducts: 0,
  });
  const [sellers, setSellers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role !== 'ADMIN') {
      router.push('/');
      return;
    }
    fetchData();
  }, [user, router]);

  const fetchData = async () => {
    try {
      const [sellersData, productsData, ordersData] = await Promise.all([
        api.getSellers(),
        api.getProducts(),
        api.getOrders(),
      ]);
      
      setSellers(sellersData);
      setProducts(productsData);
      setOrders(ordersData);
      
      // Calculate stats
      const totalUsers = sellersData.length;
      const totalProducts = productsData.length;
      const totalOrders = ordersData.length;
      const totalRevenue = ordersData.reduce((sum, order) => sum + order.totalAmount, 0);
      const pendingSellers = sellersData.filter(s => s.status === 'PENDING').length;
      const pendingProducts = productsData.filter(p => p.status === 'PENDING').length;
      
      setStats({
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
        pendingSellers,
        pendingProducts,
      });
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSeller = async (sellerId: string) => {
    try {
      await api.approveSeller(sellerId);
      setSellers(sellers.map(s => 
        s.id === sellerId ? { ...s, status: 'APPROVED' } : s
      ));
      setStats(prev => ({ ...prev, pendingSellers: prev.pendingSellers - 1 }));
    } catch (error) {
      console.error('Failed to approve seller:', error);
    }
  };

  const handleRejectSeller = async (sellerId: string) => {
    try {
      await api.rejectSeller(sellerId);
      setSellers(sellers.map(s => 
        s.id === sellerId ? { ...s, status: 'REJECTED' } : s
      ));
      setStats(prev => ({ ...prev, pendingSellers: prev.pendingSellers - 1 }));
    } catch (error) {
      console.error('Failed to reject seller:', error);
    }
  };

  const handleApproveProduct = async (productId: string) => {
    try {
      await api.approveProduct(productId);
      setProducts(products.map(p => 
        p.id === productId ? { ...p, status: 'APPROVED' } : p
      ));
      setStats(prev => ({ ...prev, pendingProducts: prev.pendingProducts - 1 }));
    } catch (error) {
      console.error('Failed to approve product:', error);
    }
  };

  const handleRejectProduct = async (productId: string) => {
    try {
      await api.rejectProduct(productId);
      setProducts(products.map(p => 
        p.id === productId ? { ...p, status: 'REJECTED' } : p
      ));
      setStats(prev => ({ ...prev, pendingProducts: prev.pendingProducts - 1 }));
    } catch (error) {
      console.error('Failed to reject product:', error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-300 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <ShoppingCart className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Sellers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingSellers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Products</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Sellers */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Sellers</CardTitle>
          </CardHeader>
          <CardContent>
            {sellers.filter(s => s.status === 'PENDING').length === 0 ? (
              <p className="text-gray-500 text-center py-4">No pending sellers</p>
            ) : (
              <div className="space-y-4">
                {sellers.filter(s => s.status === 'PENDING').map((seller) => (
                  <div key={seller.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{seller.firstName} {seller.lastName}</p>
                      <p className="text-sm text-gray-600">{seller.email}</p>
                      <p className="text-sm text-gray-600">
                        Business: {seller.sellerProfile?.businessName || 'N/A'}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveSeller(seller.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRejectSeller(seller.id)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Products */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Products</CardTitle>
          </CardHeader>
          <CardContent>
            {products.filter(p => p.status === 'PENDING').length === 0 ? (
              <p className="text-gray-500 text-center py-4">No pending products</p>
            ) : (
              <div className="space-y-4">
                {products.filter(p => p.status === 'PENDING').map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <img
                        src={product.images[0] || '/placeholder-product.jpg'}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-600">by {product.seller.businessName}</p>
                        <p className="text-sm text-gray-600">₹{product.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleApproveProduct(product.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRejectProduct(product.id)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No orders yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Order #</th>
                    <th className="text-left py-3 px-4">Customer</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 10).map((order) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium">{order.orderNumber}</td>
                      <td className="py-3 px-4">{order.customer.firstName} {order.customer.lastName}</td>
                      <td className="py-3 px-4">₹{order.totalAmount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          order.status === 'DELIVERED' 
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'SHIPPED'
                            ? 'bg-blue-100 text-blue-800'
                            : order.status === 'CONFIRMED'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
