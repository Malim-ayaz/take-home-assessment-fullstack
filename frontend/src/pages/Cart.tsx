import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api } from '../api/client';
import type { Product } from '../types';

interface CartLineItem extends Product {
  quantity: number;
  lineTotal: number;
}

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const [lineItems, setLineItems] = useState<CartLineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCartProducts() {
      if (cartItems.length === 0) {
        setLineItems([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const products = await Promise.all(
          cartItems.map(async (item) => {
            const product = await api.getProduct(item.productId);
            return {
              ...product,
              quantity: item.quantity,
              lineTotal: product.price * item.quantity,
            };
          })
        );
        setLineItems(products);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch cart products');
      } finally {
        setLoading(false);
      }
    }

    fetchCartProducts();
  }, [cartItems]);

  const total = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      setOrderError('Cart is empty');
      return;
    }

    try {
      setPlacingOrder(true);
      setOrderError(null);
      setOrderSuccess(false);

      const orderData = {
        customerEmail: customerEmail.trim() || undefined,
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      await api.createOrder(orderData);
      setOrderSuccess(true);
      clearCart();
      setCustomerEmail('');
      
      // Clear success message after 5 seconds
      setTimeout(() => setOrderSuccess(false), 5000);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div>
        <h1>Cart</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Cart</h1>
        <p style={{ color: 'red' }}>Error: {error}</p>
      </div>
    );
  }

  if (lineItems.length === 0) {
    return (
      <div>
        <h1>Cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/products">Browse Products</Link>
      </div>
    );
  }

  return (
    <div>
      <h1>Cart</h1>
      <div style={{ marginTop: '2rem' }}>
        {lineItems.map((item) => (
          <div
            key={item.id}
            style={{
              border: '1px solid #ddd',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ flex: 1 }}>
              <h3 style={{ marginTop: 0 }}>
                <Link to={`/products/${item.id}`} style={{ color: '#1e3a5f', textDecoration: 'none' }}>
                  {item.name}
                </Link>
              </h3>
              <p style={{ margin: '0.5rem 0' }}>
                Unit Price: {item.currency} {item.price.toFixed(2)}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                <label>
                  Quantity:
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                    style={{ marginLeft: '0.5rem', width: '60px', padding: '0.25rem' }}
                  />
                </label>
                <button
                  onClick={() => removeFromCart(item.id)}
                  style={{
                    background: '#dc3545',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
            <div style={{ textAlign: 'right', marginLeft: '2rem' }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1e3a5f' }}>
                {item.currency} {item.lineTotal.toFixed(2)}
              </p>
            </div>
          </div>
        ))}
        <div
          style={{
            borderTop: '2px solid #1e3a5f',
            paddingTop: '1rem',
            marginTop: '2rem',
          }}
        >
          {/* Customer Email Input */}
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="customer-email" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
              Email (optional):
            </label>
            <input
              id="customer-email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="your.email@example.com"
              style={{
                width: '100%',
                maxWidth: '400px',
                padding: '0.75rem',
                borderRadius: '4px',
                border: '1px solid #ddd',
                fontSize: '1rem',
              }}
            />
          </div>

          {/* Order Messages */}
          {orderSuccess && (
            <div
              style={{
                background: '#d4edda',
                color: '#155724',
                padding: '1rem',
                borderRadius: '4px',
                marginBottom: '1rem',
                border: '1px solid #c3e6cb',
              }}
            >
              ✓ Order placed successfully!
            </div>
          )}

          {orderError && (
            <div
              style={{
                background: '#f8d7da',
                color: '#721c24',
                padding: '1rem',
                borderRadius: '4px',
                marginBottom: '1rem',
                border: '1px solid #f5c6cb',
              }}
            >
              Error: {orderError}
            </div>
          )}

          {/* Total and Place Order Button */}
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ fontSize: '1.5rem', color: '#1e3a5f', marginBottom: '1rem' }}>
              Total: {lineItems[0]?.currency || 'USD'} {total.toFixed(2)}
            </h2>
            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder || cartItems.length === 0}
              style={{
                background: placingOrder ? '#ccc' : '#1e3a5f',
                color: 'white',
                border: 'none',
                padding: '0.75rem 2rem',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: placingOrder || cartItems.length === 0 ? 'not-allowed' : 'pointer',
                fontWeight: 'bold',
                opacity: placingOrder || cartItems.length === 0 ? 0.6 : 1,
              }}
            >
              {placingOrder ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
