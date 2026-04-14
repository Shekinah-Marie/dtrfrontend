import { useEffect, useState } from "react";
import { getAttendance } from "../services/api";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDTR } from "../utils/formatDTR";

export default function DTRDashboard() {
  const navigate = useNavigate();

  const [attendance, setAttendance] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [searchDate, setSearchDate] = useState("");

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getAttendance();

      // ✅ SAFE ARRAY HANDLING
      const safeData = data?.data || data || [];

      setAttendance(safeData);

      const uniqueUsers = [
        ...new Map(
          safeData.map((item) => [
            item.userId?._id || item.userId,
            item.userId,
          ])
        ).values(),
      ];

      setUsers(uniqueUsers.filter(Boolean));
    };

    fetchData();

    const handleUpdate = async () => {
      await fetchData();

      // ✅ FORCE RE-RENDER
      setAttendance((prev) => [...prev]);
    };

    window.addEventListener("attendance-updated", handleUpdate);

    const interval = setInterval(fetchData, 2000); // faster refresh

    return () => {
      window.removeEventListener("attendance-updated", handleUpdate);
      clearInterval(interval);
    };
  }, []);

  // ================= USER FILTER (FIXED) =================
  const userRecords = attendance.filter((a) => {
    if (!selectedUser) return false;

    const recordUserId =
      typeof a.userId === "object"
        ? a.userId._id
        : a.userId;

    return String(recordUserId) === String(selectedUser._id);
  });

  // ================= FILTER BY MONTH / DATE (FIXED - NO TIMEZONE BUG) =================
  const filteredRecords = userRecords.filter((r) => {
    if (!r.date) return false;

    const [year, month] = r.date.split("-");
    const recordMonth = parseInt(month) - 1;
    const recordYear = parseInt(year);

    const currentMonthIndex = currentMonth.getMonth();
    const currentYear = currentMonth.getFullYear();

    if (searchDate && r.date !== searchDate) return false;

    return (
      recordMonth === currentMonthIndex &&
      recordYear === currentYear
    );
  });

  // ================= SAFE DTR MAPPING =================
  const dtrMap = {};

  filteredRecords.forEach((r) => {
    const dateKey = r.date?.split("T")[0];

    if (!dateKey) return;

    dtrMap[dateKey] = {
      am_in: r.am_in || "",
      am_out: r.am_out || "",
      pm_in: r.pm_in || "",
      pm_out: r.pm_out || "",
    };
  });

  // ================= CALENDAR =================
  const generateCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    for (let i = 0; i < firstDay; i++) days.push(null);

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        d
      ).padStart(2, "0")}`;
      days.push(dateStr);
    }

    return days;
  };

  const calendarDays = generateCalendar();

  const changeMonth = (dir) => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + dir);
    setCurrentMonth(newMonth);
  };

  const handleDateClick = (date) => {
    if (!date || !dtrMap[date]) return;

    const record = dtrMap[date];

    setSelectedRecord({ date, ...record });
    setShowModal(true);
  };

  // ================= EXPORT EXCEL =================
  const exportExcel = () => {
    const rows = Object.entries(dtrMap).map(([date, r]) => ({
      Date: date,
      AM_In: r.am_in,
      AM_Out: r.am_out,
      PM_In: r.pm_in,
      PM_Out: r.pm_out,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DTR");

    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([buf]), `${selectedUser.name}_DTR.xlsx`);
  };

  // ================= EXPORT PDF =================
  const exportPDF = async () => {
    if (!selectedUser) return;

    try {
      const res = await fetch("https://dtr-server-ten.vercel.app/api/dtr/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: selectedUser._id,
          month: currentMonth.getMonth() + 1,
          year: currentMonth.getFullYear(),
        }),
      });

      const blob = await res.blob();

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedUser.name}_DTR.pdf`;
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF download error:", err);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-6">

      {/* BACK BUTTON */}
      <button
        onClick={() =>
          selectedUser ? setSelectedUser(null) : navigate("/dashboard")
        }
        className="text-sm text-blue-600 hover:underline"
      >
        ← {selectedUser ? "Back to Users" : "Back to Dashboard"}
      </button>

      {/* USER LIST */}
      {!selectedUser && (
        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h2 className="text-xl font-semibold mb-4">Select User</h2>

          <div className="grid md:grid-cols-3 gap-4">
            {users.map((user) => (
              <div
                key={user._id}
                onClick={() => setSelectedUser(user)}
                className="p-5 rounded-xl border bg-gray-50 hover:bg-blue-50 cursor-pointer transition shadow-sm"
              >
                👤 {user.name}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USER VIEW */}
      {selectedUser && (
        <>
          {/* HEADER */}
          <div className="bg-white p-5 rounded-2xl shadow-md flex justify-between items-center">
            <h2 className="text-xl font-bold">
              {selectedUser.name}'s DTR
            </h2>

            <div className="flex items-center gap-3 flex-wrap">
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="px-3 py-1 border rounded-md"
              />

              <button
                onClick={exportExcel}
                className="px-3 py-1 bg-green-600 text-white rounded-md"
              >
                Excel
              </button>

              <button
                onClick={exportPDF}
                className="px-3 py-1 bg-red-600 text-white rounded-md"
              >
                PDF
              </button>
            </div>
          </div>

          {/* CALENDAR */}
          <div className="bg-white p-6 rounded-2xl shadow-md">

            {/* MONTH NAV */}
            <div className="flex justify-center items-center gap-4 mb-4">
              <button
                onClick={() => changeMonth(-1)}
                className="px-3 py-1 bg-gray-200 rounded-md"
              >
                ◀
              </button>

              <h3 className="text-lg font-bold">
                {currentMonth.toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </h3>

              <button
                onClick={() => changeMonth(1)}
                className="px-3 py-1 bg-gray-200 rounded-md"
              >
                ▶
              </button>
            </div>

            {/* DAYS */}
            <div className="grid grid-cols-7 text-center font-semibold text-gray-600 mb-2">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* GRID */}
            <div className="grid grid-cols-7 gap-3">
              {calendarDays.map((date, i) => {
                const record = dtrMap[date];

                return (
                  <div
                    key={i}
                    onClick={() => handleDateClick(date)}
                    className={`border rounded-xl p-2 h-28 bg-gray-50 flex flex-col overflow-hidden cursor-pointer hover:bg-blue-50 transition ${
                      date ? "hover:shadow-md" : ""
                    }`}
                  >
                    {date && (
                      <>
                        <div className="text-sm font-semibold">
                          {new Date(date).getDate()}
                        </div>

                        {record && (
                          <div className="text-[10px] text-gray-600 mt-1 leading-tight space-y-0.5">
                            <div className="truncate">
                              AM: {record.am_in} / {record.am_out}
                            </div>
                            <div className="truncate">
                              PM: {record.pm_in} / {record.pm_out}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* MODAL */}
      {showModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-[320px] p-6 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-4 text-gray-500 hover:text-black text-lg"
            >
              ✕
            </button>

            <h3 className="text-lg font-bold mb-4 text-center">
              {selectedRecord.date}
            </h3>

            <div className="text-sm space-y-2">
              <div><strong>AM In:</strong> {selectedRecord.am_in}</div>
              <div><strong>AM Out:</strong> {selectedRecord.am_out}</div>
              <div><strong>PM In:</strong> {selectedRecord.pm_in}</div>
              <div><strong>PM Out:</strong> {selectedRecord.pm_out}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}