import React, { useEffect, useState, useContext} from "react";
import { AuthContext } from "../context/AuthContext";
import { Link } from 'react-router-dom';
import { apiUrl } from "../utils/api";

const AdminProducts = () => {
    const { user, token } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    
    const authToken = token || user?.token || localStorage.getItem("token");

    useEffect(() => {
      const fetchProducts = async () => {
        const res = await fetch(apiUrl('/api/products'));
        const data = await res.json();
        setProducts(Array.isArray(data)? data: []);
      };
      fetchProducts();
    }, []); 

    const handleDelete = async (id) => {
        if (window.confirm('Are you strictly sure you want to delete this?')) {
            const res = await fetch(apiUrl(`/api/products/${id}`), {
                method: "DELETE",
                headers: {
                    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
                }
            });
            if (res.ok){
                setProducts(products.filter(p => p._id !== id));
            }
        }
    };

    return (
        <div style={containerStyle}>
           <div style={{ marginBottom: "12px" }}>
             <Link to="/admin" style={{ color: "#f97316", textDecoration: "none", fontSize: "0.9rem" }}>
               ← Back to Admin Dashboard
             </Link>
           </div>
           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 
           'center', marginBottom: '20px' }}>
            <h2 style={{ color: '#fff', margin: 0, fontWeight: '700' }}>Manage Products ({products.length})</h2>
            <Link to="/admin/add-product" className="btn">+ Add Product </Link>
            </div> 

            <div style={{ overflow: 'auto' }}>
             <table style={tableStyle}>
             <thead>
                <tr style={rowStyle}>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>NAME</th>
                <th style={thStyle}>PRICE</th>
                <th style={thStyle}>CATEGORY</th>
                <th style={thStyle}>STOCK</th>
                <th style={thStyle}>ACTIONS</th>
                </tr>
             </thead>
             <tbody>
                {products?.map((product) => (
                   <tr key={product._id} style={rowStyle}>
                    <td style={tdStyle}>{product._id.substring(0, 8)}...</td>
                    <td style={tdStyle}>{product.name}</td>
                    <td style={tdStyle}>${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}</td>
                    <td style={tdStyle}>{product.category}</td>
                    <td style={tdStyle}>{product.stock}</td>
                    <td style={tdStyle}>
                     <Link to={`/admin/product/${product._id}`} style={editBtn}>
                     📝 Edit
                     </Link>
                     <button onClick={() => handleDelete(product._id)} style={deleteBtn}>
                        🗑 Delete
                     </button>
                    </td>
                </tr>
                  ))}
             </tbody>
             </table>
            </div>

        </div>
    );
};

const containerStyle = { maxWidth: '1200px', margin: '40px auto', padding: '30px',
    background: '#18181b', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)',
     color: '#fafafa'};
     const tableStyle = { width: '100%', borderCollapse: 'collapse'};
     const rowStyle = { borderBottom: '1px solid rgba(255,255,255,0.1)'};
     const thStyle = { padding: '15px', textAlign: 'left', fontSize: '0.9rem', color: '#a1a1aa'}; 
     const tdStyle = {padding: '15px', textAlign: 'left'};
     const editBtn = { background: '#3b82f6', color: '#fff', padding: '6px 12px',
     borderRadius: '4px', marginRight: '10px'};
     const deleteBtn = {background: '#ef4444', color: '#fff', padding: '6px 12px',
        borderRadius: '4px', border: 'none', cursor: 'pointer'};
     
export default AdminProducts;