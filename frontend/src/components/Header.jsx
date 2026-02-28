import { Link, useNavigate } from "react-router-dom";

function Header({ cartCount }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    // ✅ Clear everything related to auth
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    // ✅ Redirect properly to login
    navigate("/login");
  };

  return (
    <div style={styles.navbar}>
      <h2 style={styles.logo}>🛍️ MyStore</h2>

      <div style={styles.links}>
        <Link to="/products" style={styles.link}>
          Products
        </Link>

        <span style={styles.cart}>
          Cart ({cartCount || 0})
        </span>

        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 30px",
    backgroundColor: "#111",
    color: "#fff",
  },
  logo: {
    margin: 0,
  },
  links: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  link: {
    color: "white",
    textDecoration: "none",
    fontWeight: "bold",
  },
  cart: {
    fontWeight: "bold",
  },
  logout: {
    padding: "6px 12px",
    backgroundColor: "red",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default Header;