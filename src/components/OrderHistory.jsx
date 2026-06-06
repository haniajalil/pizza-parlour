import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';

export default function OrderHistory({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllOrders, setShowAllOrders] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      setLoading(true);
      try {
        let q;
        if (showAllOrders) {
          // Fetch all orders in Firestore 'orders' collection
          q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
        } else {
          // Fetch only the logged-in user's orders
          q = query(
            collection(db, 'orders'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );
        }
        
        const querySnapshot = await getDocs(q);
        const fetchedOrders = [];
        querySnapshot.forEach((doc) => {
          fetchedOrders.push({
            id: doc.id,
            ...doc.data()
          });
        });
        
        setOrders(fetchedOrders);
      } catch (err) {
        console.error("Error fetching orders from Firestore: ", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, showAllOrders]);

  if (!user) {
    return (
      <div className="container" style={{ marginTop: '80px', textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p style={{ color: 'hsl(var(--text-secondary))', marginTop: '10px' }}>
          Please sign in to view your order history.
        </p>
      </div>
    );
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Just now';
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleString();
    }
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleString();
    }
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="container history-container">
      <div className="history-header-bar">
        <div className="section-title-bar" style={{ flexGrow: 1, borderBottom: 'none', paddingBottom: 0 }}>
          <h2 className="section-title">Order History</h2>
        </div>
        
        {/* Grading mode toggle */}
        <div className="switch-container">
          <span className="switch-label" htmlFor="toggle-grading-mode">Show All Users' Orders (Grading Mode)</span>
          <label className="switch">
            <input 
              type="checkbox" 
              id="toggle-grading-mode"
              checked={showAllOrders} 
              onChange={() => setShowAllOrders(!showAllOrders)} 
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <span className="loading-spinner" style={{ width: '40px', height: '40px' }}></span>
          <p style={{ marginTop: '16px', color: 'hsl(var(--text-secondary))' }}>Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="history-empty-state">
          <span className="history-empty-state-icon">📋</span>
          <h3>No Orders Found</h3>
          <p>
            {showAllOrders 
              ? 'There are no orders stored in the entire Firestore collection.' 
              : 'You haven\'t placed any orders yet.'}
          </p>
        </div>
      ) : (
        <div className="order-history-list">
          {orders.map((order) => (
            <div className="order-history-card" key={order.id}>
              <div className="order-card-header">
                <div className="order-id-date">
                  <div className="order-id">
                    Order ID: <span>{order.id}</span>
                  </div>
                  <div className="order-date">
                    {formatDate(order.createdAt)}
                  </div>
                </div>
                <span className={`order-status-badge ${order.status === 'Completed' ? 'status-completed' : 'status-cooking'}`}>
                  {order.status || 'Preparing'}
                </span>
              </div>

              {showAllOrders && (
                <div className="order-user-info">
                  Ordered by: <strong>{order.userName}</strong> ({order.userEmail})
                </div>
              )}

              <div className="order-card-items">
                {order.items && order.items.map((item, idx) => (
                  <div className="order-card-item" key={idx}>
                    <span>{item.name} <span className="order-card-item-qty">× {item.quantity}</span></span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <span className="order-total-lbl">Grand Total</span>
                <span className="order-total-val">${(order.total || 0).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
