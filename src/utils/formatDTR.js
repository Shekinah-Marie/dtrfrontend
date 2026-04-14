export function formatDTR(records) {
  const grouped = {};

  records.forEach((rec) => {
    if (!rec.date) return;

    const date = rec.date; // ✅ USE BACKEND DATE DIRECTLY

    if (!grouped[date]) {
      grouped[date] = {
        am_in: "",
        am_out: "",
        pm_in: "",
        pm_out: "",
      };
    }

    // Convert backend fields → frontend format
    grouped[date].am_in = rec.morningIn || "";
    grouped[date].am_out = rec.morningOut || "";
    grouped[date].pm_in = rec.afternoonIn || rec.nightIn || "";
    grouped[date].pm_out = rec.afternoonOut || rec.nightOut || "";
  });

  return grouped;
}