import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ✅ FIXED CLOCK (clean ticking, no reset interval bug)
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const format = (n) => n.toString().padStart(2, "0");

  const current = {
    h: format(time.getHours()),
    m: format(time.getMinutes()),
    s: format(time.getSeconds()),
  };

  const formattedDate = time.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div style={styles.container}>
      {/* Top Bar */}
      <div style={styles.topbar}>
        <h2>Welcome to Admin Dashboard 👋</h2>

        <div style={styles.topRight}>
          <button style={styles.logout} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* 📅 DATE + ⏱ SIMPLE CLOCK */}
      <div style={styles.clockWrapper}>
        <div style={styles.dateText}>{formattedDate}</div>

        <div style={styles.clockRow}>
          <ClockUnit value={current.h} />
          <span style={styles.colon}>:</span>
          <ClockUnit value={current.m} />
          <span style={styles.colon}>:</span>
          <ClockUnit value={current.s} />
        </div>
      </div>

      {/* Buttons */}
      <div
        style={{
          ...styles.center,
          flexDirection: isMobile ? "column" : "row",
        }}
      >
        <HoverButton
          label="Users"
          icon="👤"
          onClick={() => navigate("/dashboard/users")}
        />

        <HoverButton
          label="Calendar"
          icon="📅"
          color="#16a34a"
          onClick={() => navigate("/dashboard/calendar")}
        />

        <HoverButton
          label="DTR"
          icon="🕒"
          color="#9333ea"
          onClick={() => navigate("/dashboard/dtr")}
        />
      </div>
    </div>
  );
}

/* ⏱ SIMPLE CLOCK UNIT (NO FLIP) */
function ClockUnit({ value }) {
  return (
    <div style={styles.unit}>
      <div style={styles.card}>
        {value}
      </div>
    </div>
  );
}

/* 🔥 Hover Button (unchanged) */
function HoverButton({ label, icon, onClick, color = "#2563eb" }) {
  const [hover, setHover] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        ...styles.button,
        background: color,
        transform: hover ? "scale(1.05) translateY(-6px)" : "scale(1)",
        boxShadow: hover
          ? "0 14px 30px rgba(0,0,0,0.25)"
          : "0 5px 12px rgba(0,0,0,0.12)",
      }}
    >
      <span style={styles.icon}>{icon}</span>
      {label}
    </button>
  );
}

/* 🎨 STYLES */
const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#f3f4f6",
    overflow: "hidden",
  },

  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 20px",
    background: "#fff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  },

  topRight: {
    display: "flex",
    alignItems: "center",
  },

  clockWrapper: {
    textAlign: "center",
    marginTop: "50px",
  },

  dateText: {
    fontSize: "16px",
    marginBottom: "10px",
    color: "#374151",
    fontWeight: "500",
  },

  clockRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "10px",
  },

  colon: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#2563eb",
  },

  unit: {
    width: "70px",
    height: "90px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    width: "100%",
    height: "100%",
    background: "#1f2937",
    borderRadius: "12px",
    color: "#fff",
    fontSize: "42px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  center: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "50px",
    paddingBottom: "90px",
  },

  button: { 
    display: "flex", 
    alignItems: "center", 
    justifyContent: "center", 
    gap: "12px", 
    padding: "30px 60px", 
    fontSize: "20px", 
    fontWeight: "600", 
    border: "none", 
    borderRadius: "18px", 
    color: "#fff", 
    cursor: "pointer", 
    minWidth: "260px", 
    maxWidth: "340px", 
    width: "100%", 
    transition: "all 0.3s ease", },

  icon: {
    fontSize: "26px",
  },

  logout: {
    padding: "8px 16px",
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};