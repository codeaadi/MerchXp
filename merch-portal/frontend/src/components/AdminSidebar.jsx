
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const AdminSidebar = ({ user }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user || user.role !== "admin") return null; // only show for admin

  return (
    <aside className="admin-sidebar">
      <h2>Admin Dashboard</h2>
      <ul>
        <li>
          <NavLink to="/admin/add-product">Add Product</NavLink>
        </li>
        <li>
          <NavLink to="/admin/update-product">Update Product</NavLink>
        </li>
        <li>
          <NavLink to="/admin/orders">View Orders</NavLink>
        </li>
        <li>
          <NavLink to="/admin/users">Manage Users</NavLink>
        </li>
        <li>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </li>
      </ul>
    </aside>
  );
};

export default AdminSidebar;
