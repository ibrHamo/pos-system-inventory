'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, ShoppingCart, CreditCard, Printer, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number; // Available stock
}

interface CartItem extends Product {
  cartQuantity: number;
}

export function SalesPoint() {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/api/products');
      setProducts(res.data.products);
    } catch (error) {
      console.error('Error fetching products', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.cartQuantity,
    0
  );

  const addToCart = (product: Product) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.id === product.id);
      if (existingItem) {
        if (existingItem.cartQuantity < product.quantity) {
          return currentCart.map((item) =>
            item.id === product.id
              ? { ...item, cartQuantity: item.cartQuantity + 1 }
              : item
          );
        } else {
          return currentCart;
        }
      }
      if (product.quantity > 0) {
        return [...currentCart, { ...product, cartQuantity: 1 }];
      } else {
        return currentCart;
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== productId)
    );
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    const productInStock = products.find(p => p.id === productId);
    if (!productInStock) return;

    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    
    if (newQuantity > productInStock.quantity) {
        return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === productId
          ? { ...item, cartQuantity: newQuantity }
          : item
      )
    );
  };

  const handleCheckout = async () => {
    setLoading(true);
    try {
        const saleData = {
            items: cart.map(item => ({ productId: item.id, quantity: item.cartQuantity, price: item.price })),
            totalAmount,
        };
        await axios.post('/api/sales', saleData);
        setCart([]);
        fetchProducts();
    } catch (error) {
        console.error("Error during checkout", error);
    } finally {
        setLoading(false);
    }
  };
  
  const handlePrint = () => {
    console.log("Printing receipt...", { cart, totalAmount });
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid h-screen grid-cols-1 lg:grid-cols-3">
      <div className="col-span-2 overflow-auto border-l p-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-500" />
            <Input
              placeholder="البحث عن المنتجات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <Card
              key={product.id}
              className={`cursor-pointer transition-shadow hover:shadow-md ${product.quantity === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => product.quantity > 0 && addToCart(product)}
            >
              <CardContent className="p-4">
                <h3 className="mb-2 font-semibold">{product.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">
                    {product.price.toFixed(2)} ريال
                  </span>
                  <span className="text-sm text-gray-500">
                    المتوفر: {product.quantity}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex flex-col border-l bg-gray-50">
        <div className="flex-1 overflow-auto p-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShoppingCart className="mr-2 h-5 w-5" />
                سلة المشتريات
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                 <p className="text-center text-gray-500">السلة فارغة</p>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between border-b pb-4"
                    >
                      <div>
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-gray-500">
                          {item.price.toFixed(2)} ريال × {item.cartQuantity}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() =>
                            updateQuantity(item.id, item.cartQuantity - 1)
                          }
                        >
                          -
                        </Button>
                        <span className="w-8 text-center">
                          {item.cartQuantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() =>
                            updateQuantity(item.id, item.cartQuantity + 1)
                          }
                        >
                          +
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-red-500"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <X className="h-4 w-4"/>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="border-t p-6">
          <div className="mb-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium">المجموع</span>
              <span className="text-xl font-bold">
                {totalAmount.toFixed(2)} ريال
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <Button className="w-full" disabled={cart.length === 0 || loading} onClick={handleCheckout}>
              <CreditCard className="mr-2 h-4 w-4" />
              {loading ? 'جاري المعالجة...' : 'إتمام الدفع'}
            </Button>
            <Button
              variant="outline"
              className="w-full"
              disabled={cart.length === 0}
              onClick={handlePrint}
            >
              <Printer className="mr-2 h-4 w-4" />
              طباعة الفاتورة
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}