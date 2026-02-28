import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./navbar.css";

const API = "http://127.0.0.1:8000";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  // =====================================
  // AUTH + CART UPDATE (Single useEffect)
  // =====================================
  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role");

    if (!token || token === "undefined" || token === "null") {
      setRole(null);
      setCartCount(0);
      return;
    }

    setRole(storedRole);

    if (storedRole !== "admin") {
      fetchCartCount(token);
    }

    const handleCartUpdate = () => {
      fetchCartCount(token);
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [location]);

  // =====================================
  // Fetch Cart Count
  // =====================================
  const fetchCartCount = async (token) => {
    try {
      const res = await fetch(`${API}/cart/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();

      const totalItems = data.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      setCartCount(totalItems);
    } catch (err) {
      console.error("Cart count error:", err);
    }
  };

  // =====================================
  // Logout
  // =====================================
  const logout = () => {
    localStorage.clear();
    setRole(null);
    setCartCount(0);
    navigate("/", { replace: true });
  };

  if (!localStorage.getItem("token")) return null;

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link
          to={role === "admin" ? "/admin" : "/products"}
          className="logo"
        >
          Max Mart
        </Link>
      </div>

      <div className="nav-right">

        {/* ================= ADMIN NAV ================= */}
        {role === "admin" && (
          <>
            <Link to="/admin" className="nav-link">
              Dashboard
            </Link>

            {/* ✅ NEW PROFILE LINK FOR ADMIN */}
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
          </>
        )}

        {/* ================= USER NAV ================= */}
        {role !== "admin" && (
          <>
            <Link to="/products" className="nav-link">
              Products
            </Link>

            <Link to="/cart" className="cart-icon">
              🛒
              {cartCount > 0 && (
                <span className="cart-badge">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link to="/my-orders" className="nav-link">
              My Orders
            </Link>

            {/* Optional: Profile for users too (safe to keep) */}
            <Link to="/profile" className="nav-link">
              Profile
            </Link>
          </>
        )}

        <button onClick={logout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;