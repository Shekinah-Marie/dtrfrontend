import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("https://dtr-server-ten.vercel.app/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        navigate("/dashboard");
      } else {
        alert(data.message);
      }

    } catch (err) {
      console.error(err);
      alert("Error connecting to server");
    }
  };

  return (
    <div style={styles.container}>
      {/* DARK OVERLAY */}
      <div style={styles.overlay}></div>

      <div style={styles.card}>
        {/* ✅ CENTERED LOGO */}
        <img src="/drr.png" alt="Logo" style={styles.logo} />

        <h2 style={styles.title}>Attendance System</h2>
        <p style={styles.subtitle}>Admin Access Portal</p>

        <form onSubmit={handleLogin} style={styles.form}>
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            required
          />

          <button type="submit" style={styles.primaryBtn}>
            Login
          </button>
        </form>

        {/* Divider */}
        <div style={styles.divider}>or</div>

        {/* ✅ Attendance Scan Button */}
        <button
          onClick={() => navigate("/scan")}
          style={styles.secondaryBtn}
        >
          Go to Attendance Scan
        </button>
      </div>
    </div>
  );
}

/* ===== STYLES ===== */
const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #4facfe, #00f2fe)",
    position: "relative",
    overflow: "hidden",
    fontFamily: "Arial, sans-serif",
  },

  overlay: {
    position: "absolute",
    inset: 0,
    backdropFilter: "blur(8px)",
  },

  card: {
    width: "370px",
    padding: "40px 30px",
    borderRadius: "18px",
    background: "rgba(15, 23, 42, 0.75)",
    backdropFilter: "blur(15px)",
    boxShadow: "0 15px 40px rgba(0,0,0,0.5)",
    textAlign: "center",
    color: "#fff",
    zIndex: 2,
  },

  logo: {
    width: "90px",
    height: "90px",
    objectFit: "contain",
    margin: "0 auto 15px auto", // ✅ PERFECT CENTER
    display: "block",
  },

  title: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "700",
    letterSpacing: "1px",
  },

  subtitle: {
    fontSize: "13px",
    opacity: 0.7,
    marginBottom: "25px",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },

  input: {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.05)",
    color: "#fff",
    fontSize: "14px",
    outline: "none",
  },

  primaryBtn: {
    padding: "13px",
    borderRadius: "10px",
    border: "none",
    background: "#22c55e",
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
    transition: "0.3s",
  },

  divider: {
    margin: "20px 0",
    fontSize: "12px",
    opacity: 0.6,
  },

  secondaryBtn: {
    padding: "13px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.3)",
    background: "transparent",
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
    transition: "0.3s",
  },
};