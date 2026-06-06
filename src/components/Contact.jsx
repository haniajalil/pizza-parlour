import React from 'react';

export default function Contact() {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Thank you for contacting us! We will get back to you shortly.');
    e.target.reset();
  };

  return (
    <div className="container" style={{ marginTop: '40px', maxWidth: '600px' }}>
      <div className="auth-card" style={{ padding: '40px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px' }}>Contact Us</h2>
          <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '14px' }}>
            Have a question or feedback? Drop us a message below!
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Abdul Noman" 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="noman@example.com" 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Your Message</label>
            <textarea 
              className="form-input" 
              rows="4" 
              placeholder="Enter your message here..." 
              style={{ resize: 'none', fontFamily: 'inherit' }}
              required
            ></textarea>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '12px', marginTop: '10px' }}
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
