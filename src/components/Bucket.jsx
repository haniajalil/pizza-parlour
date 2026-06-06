import React from 'react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function Bucket({ user, cart, setCart, onOrderSuccess, setActiveTab }) {
  const getUsername = () => {
    if (user) return user.displayName || user.email.split('@')[0];
    return 'Abdul';
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const handleOrder = async () => {
    if (!user) {
      alert('Please log in first to place an order.');
      setActiveTab('home'); // redirects to Home to log in
      return;
    }

    if (cart.length === 0) {
      alert('Your bucket is empty. Add some pizzas first!');
      setActiveTab('home');
      return;
    }

    try {
      // Structure the order data as requested by Phase-2
      const orderData = {
        userId: user.uid, // linked to user's doc ID
        userEmail: user.email,
        userName: user.displayName || user.email.split('@')[0],
        items: cart.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        total: cartTotal,
        status: 'Preparing',
        createdAt: serverTimestamp()
      };

      // Add to Firestore root 'orders' collection
      await addDoc(collection(db, 'orders'), orderData);
      
      // Clear cart and trigger success callback
      setCart([]);
      onOrderSuccess();
    } catch (err) {
      console.error("Error storing order in Firestore: ", err);
      alert("Failed to place order. Please check your Firestore rules.");
    }
  };

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '600px' }}>
      <div className="auth-card" style={{ padding: '40px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>Hi.. {getUsername()}</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '14px' }}>Review your bucket items below</p>
        </div>

        {cart.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'hsl(var(--text-muted))' }}>
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '10px' }}>🛒</span>
            <p>Your bucket is empty.</p>
            <button 
              className="btn btn-primary btn-sm" 
              style={{ marginTop: '16px' }}
              onClick={() => setActiveTab('home')}
            >
              Go to Menu
            </button>
          </div>
        ) : (
          <div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px', fontSize: '15px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: 'hsl(var(--text-secondary))' }}>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Quantity</th>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Item-Name</th>
                  <th style={{ textAlign: 'right', padding: '10px' }}>Price</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '12px 10px', fontWeight: '600', color: 'hsl(var(--primary))' }}>
                      {item.quantity}
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      {item.name}
                    </td>
                    <td style={{ padding: '12px 10px', textAlign: 'right', fontWeight: '600' }}>
                      Rs. {item.price * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              borderTop: '2px solid rgba(255, 255, 255, 0.1)', 
              paddingTop: '20px', 
              marginBottom: '30px' 
            }}>
              <span style={{ fontSize: '18px', fontWeight: '700', color: 'hsl(var(--text-secondary))' }}>
                Total
              </span>
              <span style={{ fontSize: '24px', fontWeight: '800', color: 'hsl(var(--primary))' }}>
                Rs. {cartTotal}
              </span>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '14px', fontSize: '16px' }}
              onClick={handleOrder}
              id="btn-bucket-order"
            >
              Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
