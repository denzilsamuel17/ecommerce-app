import { useEffect, useState } from "react";

function Profile() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Not authenticated");
        return;
      }

      try {
        const response = await fetch("http://127.0.0.1:8000/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.detail || "Failed to load profile");
          return;
        }

        setUser(data);
      } catch (err) {
        setError("Server error");
      }
    };

    fetchProfile();
  }, []);

  if (error) {
    return (
      <div style={styles.center}>
        <div style={styles.errorCard}>{error}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={styles.center}>
        <div style={styles.loading}>Loading profile...</div>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.avatar}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 style={styles.title}>My Profile</h2>
        </div>

        <div style={styles.infoRow}>
          <span style={styles.label}>Name</span>
          <span style={styles.value}>{user.name}</span>
        </div>

        <div style={styles.infoRow}>
          <span style={styles.label}>Email</span>
          <span style={styles.value}>{user.email}</span>
        </div>

        <div style={styles.infoRow}>
          <span style={styles.label}>Role</span>
          <span style={styles.value}>
            {user.is_admin ? "Admin" : "User"}
          </span>
        </div>

        <div style={styles.infoRow}>
          <span style={styles.label}>Member Since</span>
          <span style={styles.value}>
            {new Date(user.created_at).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "80vh",
    backgroundColor: "#f9f9f9",
  },
  center: {
    display: "flex",
    justifyContent: "center",
    marginTop: "60px",
  },
  card: {
    background: "#ffffff",
    padding: "50px",
    borderRadius: "18px",
    width: "420px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.08)",
    transition: "0.3s",
  },
  header: {
    textAlign: "center",
    marginBottom: "30px",
  },
  avatar: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    backgroundColor: "#e60023",
    color: "#fff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "32px",
    fontWeight: "bold",
    margin: "0 auto 15px auto",
  },
  title: {
    margin: 0,
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 0",
    borderBottom: "1px solid #eee",
    fontSize: "14px",
  },
  label: {
    fontWeight: "600",
    color: "#555",
  },
  value: {
    color: "#333",
  },
  errorCard: {
    backgroundColor: "#ffe6e6",
    color: "#cc0000",
    padding: "20px 30px",
    borderRadius: "10px",
    fontWeight: "500",
  },
  loading: {
    fontSize: "18px",
    color: "#555",
  },
};

export default Profile;