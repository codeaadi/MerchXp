import React from "react";
import { NavLink } from "react-router-dom";
import { FaShoppingCart, FaUser, FaHome, FaBoxes } from "react-icons/fa";
import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <NavLink to="/">
          <FaHome /> Home
        </NavLink>
      </div>

      <div className="navbar-right">
        <NavLink to="/bulk-order">
          <FaBoxes /> Bulk Orders
        </NavLink>
        <NavLink to="/cart">
          <FaShoppingCart /> Cart
        </NavLink>
        <NavLink to="/profile">
          <FaUser /> Profile
        </NavLink>
      </div>
    </nav>
  );
};

export default Navbar;






