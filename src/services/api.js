const API_URL = "https://dtr-server-ten.vercel.app/api"; // ✅ FIXED

/* ================= DUTY ================= */

export const getDuties = async () => {
  const res = await fetch("https://dtr-server-ten.vercel.app/api/duty/current");

  const data = await res.json();

  return data;
};

export const saveDuty = async (data) => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/duty`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

export const getAttendance = async () => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/attendance`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.json();
};

/* ================= USERS ================= */

export const enrollFace = async (data) => {
  const res = await fetch(`${API_URL}/users/enroll`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

// Get all users
export const getUsers = async () => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/users`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  console.log("Fetched users:", data);

  return data;
};

// Create user
export const createUser = async (data) => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

// Update user
export const updateUser = async (id, data) => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/users/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

// Delete user
export const deleteUser = async (id) => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/users/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.json();
};