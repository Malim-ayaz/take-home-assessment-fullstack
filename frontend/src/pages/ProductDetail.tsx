import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      if (!id) {
        setError('Product ID is required');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const data = await api.getProduct(id);
        setProduct(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message.includes('404') || err.message.includes('not found') 
            ? 'Product not found' 
            : err.message);
        } else {
          setError('Failed to fetch product');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div>
        <h1>Product Detail</h1>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h1>Product Detail</h1>
        <p style={{ color: 'red' }}>Error: {error}</p>
        <Link to="/products">← Back to Products</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div>
        <h1>Product Detail</h1>
        <p style={{ color: 'red' }}>Product not found</p>
        <Link to="/products">← Back to Products</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/products" style={{ color: '#1e3a5f', textDecoration: 'none', marginBottom: '1rem', display: 'inline-block' }}>
        ← Back to Products
      </Link>
      <div style={{ marginTop: '2rem' }}>
        <h1>{product.name}</h1>
        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e3a5f', marginBottom: '1rem' }}>
          {product.currency} {product.price.toFixed(2)}
        </p>
        <p style={{ color: product.inStock ? 'green' : 'red', fontSize: '1rem', marginBottom: '1rem' }}>
          {product.inStock ? '✓ In Stock' : '✗ Out of Stock'}
        </p>
        <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}>{product.description}</p>
        {product.tags && product.tags.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <strong>Tags: </strong>
            {product.tags.map((tag, index) => (
              <span key={tag} style={{ 
                background: '#f0f0f0', 
                padding: '0.25rem 0.5rem', 
                borderRadius: '4px', 
                marginRight: '0.5rem',
                fontSize: '0.9rem'
              }}>
                {tag}
              </span>
            ))}
          </div>
        )}
        {product.inStock && (
          <div style={{ marginTop: '2rem' }}>
            <button
              onClick={() => {
                addToCart(product.id, 1);
                setAddedToCart(true);
                setTimeout(() => setAddedToCart(false), 2000);
              }}
              style={{
                background: '#1e3a5f',
                color: 'white',
                border: 'none',
                padding: '0.75rem 2rem',
                borderRadius: '4px',
                fontSize: '1rem',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              {addedToCart ? '✓ Added to Cart!' : 'Add to Cart'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
