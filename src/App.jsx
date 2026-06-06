import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import Navbar from './components/Navbar';
import PizzaMenu from './components/PizzaMenu';
import Bucket from './components/Bucket';
import Login from './components/Login';
import OrderHistory from './components/OrderHistory';
import Contact from './components/Contact';

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [cart, setCart] = useState([]);
  const [alert, setAlert] = useState(null);

  // Monitor auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Alert helper
  const showAlert = (message, type = 'success') => {
    setAlert({ message, type });
    setTimeout(() => {
      setAlert(null);
    }, 4000);
  };

  const handleAuthSuccess = (authenticatedUser, message) => {
    setUser(authenticatedUser);
    showAlert(message, 'success');
    setActiveTab('home'); // Go back to Home menu
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      showAlert('Signed out successfully!', 'success');
      setActiveTab('home');
    } catch (err) {
      showAlert('Logout failed: ' + err.message, 'error');
    }
  };

  const handleOrderSuccess = () => {
    showAlert('🍕 Order placed successfully! Your pizza is being prepared!', 'success');
    setActiveTab('history'); // Navigate to Order History
  };

  if (authLoading) {
    return (
      <div className="full-page-loading">
        <span className="loading-spinner" style={{ width: '50px', height: '50px', borderTopColor: 'hsl(var(--primary))' }}></span>
        <h3 style={{ marginTop: '20px', color: 'hsl(var(--text-secondary))' }}>Initializing application...</h3>
      </div>
    );
  }

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div>
      {/* Toast Alert */}
      {alert && (
        <div className={`alert alert-${alert.type}`} role="alert" id="global-alert-toast">
          <span>{alert.type === 'success' ? '✅' : '❌'}</span>
          <span>{alert.message}</span>
        </div>
      )}

      {/* Navigation Bar */}
      <Navbar 
        user={user} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
        cartCount={cartItemCount}
      />

      {/* Main Content Areas based on selected tab */}
      <main style={{ paddingBottom: '60px' }}>
        {activeTab === 'home' && (
          <PizzaMenu 
            user={user} 
            cart={cart} 
            setCart={setCart} 
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'bucket' && (
          <Bucket 
            user={user}
            cart={cart}
            setCart={setCart}
            onOrderSuccess={handleOrderSuccess}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'login' && (
          <Login 
            onAuthSuccess={handleAuthSuccess} 
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'history' && (
          <OrderHistory 
            user={user} 
          />
        )}

        {activeTab === 'contact' && (
          <Contact />
        )}
      </main>
    </div>
  );
}
