import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { enrollFace, getUsers } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Users() {
  const videoRef = useRef();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = "/models";

      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
    };

    loadModels();
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });
    videoRef.current.srcObject = stream;
  };

  const handleEnroll = async () => {
    if (!name) return alert("Enter name first");

    setLoading(true);

    try {
      const detection = await faceapi
        .detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        alert("No face detected");
        setLoading(false);
        return;
      }

      const descriptor = Array.from(detection.descriptor);

      const data = await enrollFace({ name, descriptor });

      if (data.message) alert(data.message);

      setName("");
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert("Enrollment failed");
    }

    setLoading(false);
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()) ||
    user._id.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLastUser = currentPage * rowsPerPage;
  const indexOfFirstUser = indexOfLastUser - rowsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-6">

      {/* ================= BACK BUTTON ================= */}
      <button
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition"
      >
        ← Back to Dashboard
      </button>

      {/* ================= TITLE ================= */}
      <h2 className="text-2xl font-bold text-gray-800">
        Face Enrollment
      </h2>

      {/* ================= CAMERA ================= */}
      <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col items-center gap-4">
        <video
          ref={videoRef}
          autoPlay
          muted
          className="w-[420px] max-w-full rounded-xl shadow-lg"
        />

        <input
          type="text"
          placeholder="Enter name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-4 py-2 border rounded-lg w-64"
        />

        <div className="flex gap-3">
          <button
            onClick={startCamera}
            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Start Camera
          </button>

          <button
            onClick={handleEnroll}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {loading ? "Enrolling..." : "Enroll Face"}
          </button>
        </div>
      </div>

      {/* ================= USERS TABLE ================= */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">
          Registered Users
        </h3>

        {/* SEARCH */}
        <input
          type="text"
          placeholder="Search by name or ID..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full mb-4 px-4 py-2 border rounded-lg"
        />

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-600 text-sm">
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">User ID</th>
              </tr>
            </thead>

            <tbody>
              {currentUsers.map((user) => (
                <tr key={user._id} className="border-t hover:bg-gray-50">
                  <td className="p-3 font-medium">{user.name}</td>
                  <td className="p-3 text-xs text-gray-500 font-mono">
                    {user._id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredUsers.length === 0 && (
            <p className="text-center text-gray-500 py-4">
              No users found
            </p>
          )}
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center items-center gap-4 mt-4">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="px-3 py-1 bg-blue-600 text-white rounded-md"
          >
            Prev
          </button>

          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages || 1}
          </span>

          <button
            onClick={() =>
              setCurrentPage((p) => Math.min(p + 1, totalPages))
            }
            className="px-3 py-1 bg-blue-600 text-white rounded-md"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}