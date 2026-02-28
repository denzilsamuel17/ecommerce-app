import { useState } from "react";
import { useNavigate } from "react-router-dom";


function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    localStorage.removeItem("token");
    localStorage.removeItem("role");

    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Invalid credentials");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.role);

      if (data.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/products", { replace: true });
      }
    } catch (err) {
      setError("Server error. Is backend running?");
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      
      {/* LEFT SIDE BRANDING */}
      <div style={styles.left}>
        <h1 style={styles.brand}>Max Mart</h1>
        <h2 style={styles.tagline}>
          Shop Smart.<br />Save Max.
        </h2>
        <p style={styles.description}>
          Discover a world of curated premium essentials, crafted for you.
        </p>
      </div>

      {/* RIGHT SIDE LOGIN CARD */}
      <div style={styles.right}>
        <form onSubmit={handleLogin} style={styles.card}>
          <h2 style={styles.heading}>Welcome Back</h2>

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading}
            style={styles.button}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && <p style={styles.error}>{error}</p>}

          <p style={styles.footerText}>
            Don't have an account?{" "}
            <span
              style={styles.link}
              onClick={() => navigate("/register")}
            >
              Sign up
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    backgroundColor: "#ffffff",
    fontFamily: "Segoe UI, sans-serif",
  },
  left: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    padding: "80px",
  },
  brand: {
    fontSize: "48px",
    fontWeight: "bold",
    color: "#e60023",
    marginBottom: "20px",
  },
  tagline: {
    fontSize: "36px",
    fontWeight: "600",
    marginBottom: "20px",
  },
  description: {
    fontSize: "16px",
    color: "#555",
    maxWidth: "400px",
  },
  right: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  card: {
    background: "#ffffff",
    padding: "40px",
    borderRadius: "15px",
    width: "380px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
  },
  heading: {
    textAlign: "center",
    marginBottom: "25px",
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#e60023",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
  },
  error: {
    color: "red",
    marginTop: "15px",
    textAlign: "center",
  },
  footerText: {
    marginTop: "20px",
    textAlign: "center",
    fontSize: "14px",
  },
  link: {
    color: "#e60023",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default Login;