import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from 'react-router-dom';
import { apiUrl } from "../utils/api";

const AdminDashboard = () => {
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);

    const authToken = token || user?.token || localStorage.getItem("token");

    useEffect(() => {
      if (!user || user.role !== 'admin') {
         navigate('/')
         return; 
    }

    const fetchStats = async () => {
        try {
            const res = await fetch(apiUrl('/api/analytics'), {
                headers: {
                    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
                }
            });
            const data = await res.json();
            if (res.ok) {
                setStats(data);
        }else {
            if (res.status === 401) {
              navigate('/login');
            }
            setStats({ totalOrders: 0, totalProducts: 0, totalUsers: 0, totalRevenue: 0 });
        }
    } catch (error) {
        console.error(error);
    }
    };
   fetchStats();
    }, [user, navigate]);


    const cardStyle = {
        padding: "25px",
        background: '#18181b',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap:'10px'
    };

    const numberStyle = {
        fontSize: '2.5rem',
        fontWeight:'700',
        color:'#f97316'
    };

    return (
      <div style={{ padding:'20px', maxWidth: '1000px', margin: '0 auto'}}>
       <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '5px'}}>
        <img src="/shopNest.jpg" alt="Logo" style={{ height: '40px', width: '40px', borderRadius: '8px',
            objectFit: 'cover', filter: 'drop-shadow(0 0px 10px rgba(249,115,22,0.3))'}} />
            <h2 style={{ margin: 0}}>Admin Dashboard</h2>
        </div>
        <p style={{ color: '#a1a1aa', marginBottom: '30px', fontSize: '1.1rem'}}
        >Welcome back, <span style={{color: '#fff'}}>{user?.name}</span></p>
             
       {stats ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px'}}>
              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ color: '#a1a1aa', fontSize: '0.95rem', margin: 0 }}>Total Orders</h4>
                  <span style={{ fontSize: '1.4rem' }}>📋</span>
                </div>
                <div style={numberStyle}>{stats.totalOrders ?? 0}</div>
                <span style={{ fontSize: '0.8rem', color: '#10b981' }}>Live orders database</span>
              </div>

              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ color: '#a1a1aa', fontSize: '0.95rem', margin: 0 }}>Total Products</h4>
                  <span style={{ fontSize: '1.4rem' }}>📦</span>
                </div>
                <div style={numberStyle}>{stats.totalProducts ?? 0}</div>
                <span style={{ fontSize: '0.8rem', color: '#f97316' }}>Active catalog items</span>
              </div>

              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ color: '#a1a1aa', fontSize: '0.95rem', margin: 0 }}>Total Users</h4>
                  <span style={{ fontSize: '1.4rem' }}>👥</span>
                </div>
                <div style={numberStyle}>{stats.totalUsers ?? 0}</div>
                <span style={{ fontSize: '0.8rem', color: '#60a5fa' }}>Registered accounts</span>
              </div>

              <div style={cardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ color: '#a1a1aa', fontSize: '0.95rem', margin: 0 }}>Total Revenue</h4>
                  <span style={{ fontSize: '1.4rem' }}>💰</span>
                </div>
                <div style={{ ...numberStyle, color: '#10b981' }}>₹{stats.totalRevenue ?? 0}</div>
                <span style={{ fontSize: '0.8rem', color: '#10b981' }}>Gross revenue settled</span>
              </div>            
           </div>
        ) : (
            <div style={{ textAlign: 'center', margin: '50px 0', color: '#f97316', fontSize: '1.1rem' }}>
              Loading metrics...
            </div>
        )}
        
        {/* Quick Management Hub */}
        <div style={{
          marginTop: '35px',
          padding: '30px',
          background: '#141416',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.4)',
        }}>
          <h3 style={{ marginBottom: '20px', color: '#fff', fontSize: '1.25rem', fontWeight: '700' }}>
            Administrative Controls
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <button
              className="btn"
              onClick={() => navigate('/admin/add-product')}
              style={{ padding: '16px', fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              ➕ Add New Product
            </button>
            <button
              onClick={() => navigate('/admin/products')}
              style={{
                background: '#27272a',
                color: '#fff',
                border: '1px solid #3f3f46',
                borderRadius: '8px',
                padding: '16px',
                fontSize: '0.95rem',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s ease',
              }}
            >
              📦 Manage Products
            </button>
            <button
              onClick={() => navigate('/admin/orders')}
              style={{
                background: '#27272a',
                color: '#fff',
                border: '1px solid #3f3f46',
                borderRadius: '8px',
                padding: '16px',
                fontSize: '0.95rem',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s ease',
              }}
            >
              📋 Customer Orders
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              style={{
                background: '#27272a',
                color: '#fff',
                border: '1px solid #3f3f46',
                borderRadius: '8px',
                padding: '16px',
                fontSize: '0.95rem',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.2s ease',
              }}
            >
              👥 Users Directory
            </button>
         </div>
        </div>
      </div>
    );
};

export default AdminDashboard;
