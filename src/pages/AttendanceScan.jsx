import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { getUsers } from "../services/api";

export default function AttendanceScan() {
  const videoRef = useRef();

  const [users, setUsers] = useState([]);
  const [recognizedUser, setRecognizedUser] = useState(null);
  const [clock, setClock] = useState(new Date().toLocaleString());

  const [isReady, setIsReady] = useState(false);
  const [message, setMessage] = useState("Initializing...");

  const lockMessageRef = useRef(false);

  const getCurrentShift = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 14) return "Morning";
    if (hour >= 13 && hour < 22) return "Afternoon";
    return "Night";
  };

  useEffect(() => {
    const init = async () => {
      const MODEL_URL = "/models";

      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);

      const data = await getUsers();
      setUsers(data);

      await startCamera();
      startClock();
      startRecognition(data);
    };

    init();
  }, []);

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });
    videoRef.current.srcObject = stream;
  };

  const startClock = () => {
    setInterval(() => {
      setClock(new Date().toLocaleString());
    }, 1000);
  };

  const startRecognition = async (userData) => {
    const matcher = new faceapi.FaceMatcher(
      userData.map(
        (u) =>
          new faceapi.LabeledFaceDescriptors(u.name, [
            new Float32Array(u.faceDescriptor),
          ])
      ),
      0.45
    );

    setMessage("🔍 Align your face in the frame...");

    setInterval(async () => {
      if (!videoRef.current) return;
      if (lockMessageRef.current) return;

      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        const match = matcher.findBestMatch(detection.descriptor);

        if (match.label !== "unknown") {
          setRecognizedUser(match.label);
          setIsReady(true);
          setMessage("Face Detected");
        } else {
          setRecognizedUser(null);
          setIsReady(false);
          setMessage("Face not recognized");
        }
      } else {
        setRecognizedUser(null);
        setIsReady(false);
        setMessage("No face detected");
      }
    }, 1500);
  };

  const handleAttendance = async () => {
    if (!isReady || !recognizedUser) {
      setMessage("⚠️ No valid face detected");
      return;
    }

    const user = users.find((u) => u.name === recognizedUser);

    await fetch("http://localhost:5000/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user._id }),
    });

    // ✅ LOCK UI MESSAGE
    lockMessageRef.current = true;

    setMessage(`✔ Attendance recorded for ${recognizedUser}`);

    // 🔥 IMPORTANT: trigger dashboard refresh
    window.dispatchEvent(new Event("attendance-updated"));

    setTimeout(() => {
      lockMessageRef.current = false;
      setMessage("🔍 Align your face in the frame...");
    }, 4000);
  };

  return (
    <div style={styles.container}>
      <video ref={videoRef} autoPlay muted playsInline style={styles.video} />

      <div style={styles.topBar}>
        <div>
          <h1 style={styles.title}>ATTENDANCE KIOSK</h1>
          <p style={styles.subtitle}>Face Recognition System</p>
        </div>

        <div style={styles.meta}>
          <span>Shift: {getCurrentShift()}</span>
          <span>{clock}</span>
        </div>
      </div>

      <div style={styles.bottomBar}>
        <div style={styles.bottomCard}>
          <div style={styles.statusRow}>
            <span style={styles.message}>{message}</span>

            <span
              style={{
                ...styles.badge,
                backgroundColor: isReady ? "#16a34a" : "#dc2626",
              }}
            >
              {isReady ? "READY" : "NOT READY"}
            </span>
          </div>

          {recognizedUser && (
            <div style={styles.userBox}>
              👤 <strong>{recognizedUser}</strong>
            </div>
          )}

          <button
            onClick={handleAttendance}
            disabled={!isReady}
            style={{
              ...styles.button,
              backgroundColor: isReady ? "#22c55e" : "#6b7280",
            }}
          >
            Record Attendance
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== STYLES ===== */
const styles = {
  container: {
    position: "fixed",
    inset: 0,
    overflow: "hidden",
    background: "#000",
    fontFamily: "Arial, sans-serif",
    color: "#fff",
  },

  video: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    zIndex: 0,
  },

  topBar: {
    position: "absolute",
    top: 0,
    width: "100%",
    padding: "20px 32px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 2,
    background: "rgba(0,0,0,0.25)",
    backdropFilter: "blur(6px)",
  },

  title: {
    margin: 0,
    fontSize: "28px",
    letterSpacing: "2px",
    fontWeight: "700",
  },

  subtitle: {
    margin: 0,
    fontSize: "14px",
    opacity: 0.7,
  },

  meta: {
    textAlign: "right",
    fontSize: "14px",
    opacity: 0.9,
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: "24px",
    display: "flex",
    justifyContent: "center",
    zIndex: 2,
  },

  bottomCard: {
    background: "rgba(0,0,0,0.5)",
    backdropFilter: "blur(8px)",
    padding: "20px",
    borderRadius: "14px",
    width: "100%",
    maxWidth: "500px",
    border: "1px solid rgba(255,255,255,0.1)",
    textAlign: "center",
  },

  statusRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },

  message: {
    fontSize: "16px",
    fontWeight: "600",
  },

  badge: {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
  },

  userBox: {
    marginBottom: "12px",
    fontSize: "16px",
  },

  button: {
    padding: "14px",
    fontSize: "16px",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    cursor: "pointer",
    width: "100%",
  },
};