import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, updateProfile } from 'firebase/auth';
import { auth, googleProvider, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';

const PIZZAS = [
  {
    id: 'margherita',
    name: 'Margherita',
    desc: 'Classic delight with 100% real mozzarella cheese.',
    price: 800,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'pepperoni',
    name: 'Pepperoni',
    desc: 'Loaded with spicy pepperoni and melting cheese.',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'bbq-chicken',
    name: 'BBQ Chicken',
    desc: 'Grilled chicken, onions, and sweet BBQ sauce.',
    price: 1500,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60'
  },
  {
    id: 'veggie',
    name: 'Veggie',
    desc: 'Fresh bell peppers, onions, tomatoes, and olives.',
    price: 1000,
    image: 'https://images.unsplash.com/photo-1571066811602-71683a3f680d?w=500&auto=format&fit=crop&q=60'
  }
];

export default function PizzaMenu({ user, cart, setCart, onAuthSuccess, onLogout }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addToCart = (pizza) => {
    const existing = cart.find(item => item.id === pizza.id);
    if (existing) {
      setCart(cart.map(item => 
        item.id === pizza.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...pizza, quantity: 1 }]);
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let userCredential;
      if (isRegister) {
        if (!name.trim()) throw new Error('Please enter your name.');
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      }

      const u = userCredential.user;
      // Store in Firestore users collection
      await setDoc(doc(db, "users", u.uid), {
        uid: u.uid,
        name: u.displayName || name || u.email.split('@')[0],
        email: u.email,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      onAuthSuccess(u, isRegister ? 'Account created successfully!' : 'Logged in successfully!');
      setEmail('');
      setPassword('');
      setName('');
    } catch (err) {
      let msg = err.message;
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const u = result.user;
      
      await setDoc(doc(db, "users", u.uid), {
        uid: u.uid,
        name: u.displayName || u.email.split('@')[0],
        email: u.email,
        photoURL: u.photoURL || '',
        updatedAt: new Date().toISOString()
      }, { merge: true });

      onAuthSuccess(u, 'Logged in with Google successfully!');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const getUsername = () => {
    if (user) return user.displayName || user.email.split('@')[0];
    return 'Abdul';
  };

  return (
    <div className="container" style={{ marginTop: '20px' }}>
      <div className="hero-section" style={{ padding: '30px 0', minHeight: 'auto' }}>
        <div className="hero-content">
          <h1 className="hero-title" style={{ fontSize: '36px' }}>
            Pizza Ordering <span>System</span>
          </h1>
          <p className="hero-subtitle" style={{ fontSize: '14px' }}>
            Order fresh pizzas and view your history instantly with Firestore & Authentication.
          </p>
        </div>
      </div>

      <div className="shop-layout">
        {/* Left column: Pizza Menu */}
        <div className="menu-section">
          <div className="section-title-bar">
            <h2 className="section-title">Menu</h2>
          </div>
          
          <div className="pizza-grid">
            {PIZZAS.map((pizza) => (
              <div className="pizza-card" key={pizza.id}>
                <div className="pizza-image-wrapper" style={{ height: '160px' }}>
                  <img src={pizza.image} alt={pizza.name} className="pizza-img" />
                </div>
                <div className="pizza-content" style={{ padding: '16px' }}>
                  <h3 className="pizza-name" style={{ fontSize: '16px', marginBottom: '4px' }}>{pizza.name}</h3>
                  <p className="pizza-desc" style={{ fontSize: '12px', marginBottom: '12px' }}>{pizza.desc}</p>
                  <div className="pizza-footer" style={{ paddingTop: '10px' }}>
                    <span className="pizza-price" style={{ fontSize: '16px' }}>Rs. {pizza.price}</span>
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => addToCart(pizza)}
                      id={`btn-add-${pizza.id}`}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Auth & Cart Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Auth Card */}
          <div className="auth-card" style={{ padding: '24px', width: '100%', maxWidth: '100%' }}>
            {user ? (
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ marginBottom: '8px' }}>Hi, {getUsername()}!</h3>
                <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '13px', marginBottom: '16px' }}>
                  You are successfully authenticated.
                </p>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={onLogout}>
                  Signout
                </button>
              </div>
            ) : (
              <div>
                <h3 style={{ marginBottom: '16px', fontSize: '18px', textAlign: 'center' }}>
                  {isRegister ? 'Register Account' : 'Login'}
                </h3>
                
                {error && (
                  <div style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    padding: '8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    marginBottom: '12px',
                    textAlign: 'center'
                  }}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleAuth}>
                  {isRegister && (
                    <div className="form-group" style={{ marginBottom: '12px' }}>
                      <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px' }}>Name</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ padding: '8px 12px' }}
                        placeholder="Abdul"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px' }}>User-Name OR Email</label>
                    <input
                      type="email"
                      className="form-input"
                      style={{ padding: '8px 12px' }}
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <label className="form-label" style={{ fontSize: '12px', marginBottom: '4px' }}>Password</label>
                    <input
                      type="password"
                      className="form-input"
                      style={{ padding: '8px 12px' }}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary btn-sm" 
                    style={{ width: '100%', padding: '10px' }}
                    disabled={loading}
                  >
                    {loading ? <span className="loading-spinner"></span> : (isRegister ? 'Sign Up' : 'Login')}
                  </button>
                </form>

                <div className="auth-divider" style={{ margin: '16px 0', fontSize: '10px' }}>Or</div>

                <button 
                  onClick={handleGoogleSignIn} 
                  className="btn btn-google btn-sm" 
                  disabled={loading}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Google Login
                </button>

                <div className="auth-toggle" style={{ marginTop: '14px', fontSize: '12px' }}>
                  {isRegister ? 'Already registered?' : 'New User --'}{' '}
                  <button 
                    type="button" 
                    className="auth-toggle-link"
                    style={{ fontSize: '12px' }}
                    onClick={() => {
                      setIsRegister(!isRegister);
                      setError('');
                    }}
                  >
                    {isRegister ? 'Login' : 'SIGN-UP'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Cart Card */}
          <div className="cart-panel" style={{ padding: '24px', position: 'static', maxHeight: 'none' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
              Cart Summary
            </h3>
            <div style={{ marginBottom: '16px', fontSize: '15px', fontWeight: '500' }}>
              {getUsername()} Your Order Total
              <div style={{ fontSize: '24px', fontWeight: '800', color: 'hsl(var(--primary))', marginTop: '6px' }}>
                Rs. {cartTotal}
              </div>
            </div>
            
            {cart.length > 0 && (
              <button 
                className="btn btn-secondary btn-sm" 
                style={{ width: '100%', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                onClick={clearCart}
              >
                Clear Cart
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
