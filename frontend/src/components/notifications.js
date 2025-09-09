import React, { useEffect, useState } from "react";

function Navbar({ user, handleLogout }) {
  return (
    <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-lg">
      <h1 className="text-xl font-bold">Messaging App</h1>
      <div className="flex items-center gap-4">
        <span className="text-lg">Welcome, {user?.username || "User"} 👋</span>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-200"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

function Notifications({ token }) {
  const [notifications, setNotifications] = useState([]);
console.log("Notifications component rendered with token:", notifications);

  useEffect(() => {
    fetch("/api/notifications", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setNotifications(data))
      .catch((err) => console.error("Error fetching notifications:", err));
  }, [token]);

  return (
    <div className="p-4 max-w-md mx-auto mt-6 bg-white shadow rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Notifications</h2>
      {notifications.length === 0 ? (
        <p className="text-gray-500">No new notifications</p>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li
              key={n.id}
              className="flex items-center gap-3 bg-gray-100 p-3 rounded-lg hover:bg-gray-200 transition"
            >
              <img
                src={n.senderProfilePic || "/default-avatar.png"} // profile pic
                alt={n.senderUsername || "User"}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="text-gray-800">
                  <span className="font-semibold">
                    {n.senderUsername || "Someone"}
                  </span>{" "}
                  {n.text}
                </p>
                <span className="text-gray-500 text-sm">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Full App Example
export default function App({ user, token, handleLogout }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} handleLogout={handleLogout} />
      <Notifications token={token} />
    </div>
  );
}
