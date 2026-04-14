import { useEffect, useState } from "react";
import { getDuties } from "../services/api";
import { useNavigate } from "react-router-dom";

export default function DutyCalendar() {
  const [duties, setDuties] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());

  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  // ================= REALTIME CLOCK =================
  useEffect(() => {
    const clock = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(clock);
  }, []);

  const formattedDateTime = now.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }) + " • " + now.toLocaleTimeString();

  // ================= FETCH DUTIES =================
  const fetchDuties = async () => {
    try {
      setLoading(true);
      const data = await getDuties();
      setDuties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setDuties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDuties();
    const interval = setInterval(fetchDuties, 10000);

    const handleUpdate = () => fetchDuties();
    window.addEventListener("attendance-updated", handleUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener("attendance-updated", handleUpdate);
    };
  }, []);

  useEffect(() => {
    setSelectedDate(today);
  }, [today]);

  // ================= DATE FORMAT =================
  const formatDateWord = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // ================= LOG COUNT (CORE RULE) =================
  const getLogCount = (d) => {
    return [d.am_in, d.am_out, d.pm_in, d.pm_out].filter(Boolean).length;
  };

  const isOffDuty = (d) => getLogCount(d) >= 2;

  // ================= CURRENT DUTY =================
  const currentDuty = duties.filter((d) => d.date === today);

  const onDutyUsers = currentDuty.filter((d) => !isOffDuty(d));

  // ================= SHIFT LABEL (UNCHANGED VISUAL) =================
  const getShift = (d) => {
    if (d.am_in && !d.am_out)
      return { label: "AM Arrival", color: "bg-yellow-100 text-yellow-700" };

    if (d.am_out && !d.pm_in)
      return { label: "AM Departure", color: "bg-orange-100 text-orange-700" };

    if (d.pm_in && !d.pm_out)
      return { label: "PM Arrival", color: "bg-blue-100 text-blue-700" };

    if (d.pm_out)
      return { label: "PM Departure", color: "bg-purple-100 text-purple-700" };

    return { label: "No Record", color: "bg-gray-100 text-gray-700" };
  };

  // ================= CALENDAR =================
  const generateCalendar = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    for (let i = 0; i < firstDay; i++) days.push(null);

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}`;
      days.push(dateStr);
    }

    return days;
  };

  const calendarDays = generateCalendar();

  const dutiesForSelectedDate = duties.filter(
    (d) => d.date === selectedDate
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-6">

      {/* BACK BUTTON */}
      <button
        onClick={() => navigate("/dashboard")}
        className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 transition"
      >
        ← Back to Dashboard
      </button>

      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Current Duty
          </h2>
          <p className="text-sm text-gray-500">{formattedDateTime}</p>
        </div>

        {/* CURRENT DUTY (NAME ONLY) */}
        <div className="flex flex-wrap gap-3">
          {onDutyUsers.length === 0 ? (
            <p className="text-gray-500">No one currently on duty.</p>
          ) : (
            onDutyUsers.map((d) => (
              <div
                key={d._id}
                className="px-4 py-2 rounded-xl border bg-gray-50 shadow-sm"
              >
                <span className="font-medium">{d.userId?.name}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CALENDAR */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h3 className="font-semibold mb-4 text-gray-700">Calendar</h3>

        <div className="grid grid-cols-7 text-center font-semibold text-gray-500 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((date, index) => {
            const isToday = date === today;
            const isSelected = date === selectedDate;

            return (
              <div key={index}>
                {date ? (
                  <button
                    onClick={() => setSelectedDate(date)}
                    className={`w-full h-14 rounded-xl border flex items-center justify-center transition
                      ${isSelected ? "bg-blue-500 text-white" : "hover:bg-blue-50"}
                      ${isToday && !isSelected ? "border-blue-400" : "border-gray-200"}
                    `}
                  >
                    {new Date(date).getDate()}
                  </button>
                ) : (
                  <div className="h-14"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">
          Records for: {formatDateWord(selectedDate)}
        </h3>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : dutiesForSelectedDate.length === 0 ? (
          <p className="text-gray-500">No records for this date.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-600 text-sm">
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3">AM</th>
                  <th className="p-3">PM</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {dutiesForSelectedDate.map((d) => (
                  <tr key={d._id} className="border-t hover:bg-gray-50">
                    <td className="p-3 font-medium">
                      {d.userId?.name}
                    </td>

                    <td className="p-3 text-center text-sm">
                      {d.am_in || "-"} <br />
                      {d.am_out || "-"}
                    </td>

                    <td className="p-3 text-center text-sm">
                      {d.pm_in || "-"} <br />
                      {d.pm_out || "-"}
                    </td>

                    <td className="p-3 text-center">
                      {isOffDuty(d) ? (
                        <span className="px-3 py-1 rounded-full text-xs bg-green-100 text-green-700">
                          Off Duty
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700">
                          On Duty
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}