import React, { useState, useEffect } from "react";

const AdminPanel = ({ token, handleLogout, handleBack, adminUsername }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await fetch("http://localhost:5000/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [token]);

  const handleSaveProfile = async () => {
    if (!selectedUser) return;
    setSaving(true);
    setSuccessMsg("");

    const updates = {
      username: selectedUser.username,
      email: selectedUser.email,
      role: selectedUser.role,
      isBlocked: selectedUser.isBlocked,
      forcedPasswordReset: selectedUser.forcedPasswordReset,
    };

    try {
      const res = await fetch(
        `http://localhost:5000/admin/users/${selectedUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updates),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");

      // Update state
      setUsers(users.map((u) => (u.id === data.user.id ? data.user : u)));
      setSelectedUser(null);
      setSuccessMsg("User updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading users...</div>;
  if (error) return <div className="text-red-500">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold">User Management</h1>
        <div className="flex items-center gap-4">
          <span className="text-lg">Welcome, {adminUsername || "User"} 👋</span>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-200"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="p-6">
        {successMsg && (
          <div className="mb-4 p-3 bg-green-100 text-green-700 rounded shadow">
            {successMsg}
          </div>
        )}

        {users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <table className="w-full border-collapse border text-center bg-white shadow rounded">
            <thead>
              <tr className="bg-gray-200">
                <th className="border p-2">Profile Pic</th>
                <th className="border p-2">Username</th>
                <th className="border p-2">Email</th>
                <th className="border p-2">Role</th>
                <th className="border p-2">Blocked</th>
                <th className="border p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="border p-2">
                    {user.profilePic ? (
                      <img
                        src={`http://localhost:5000${user.profilePic}`}
                        alt="Profile"
                        className="w-12 h-12 rounded-full mx-auto object-cover"
                      />
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td className="border p-2">{user.username}</td>
                  <td className="border p-2">{user.email}</td>
                  <td className="border p-2">{user.role}</td>
                  <td className="border p-2">
                    {user.isBlocked ? "Yes" : "No"}
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                    >
                      Edit Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Profile Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">
              Edit Profile: {selectedUser.username}
            </h2>

            <div className="flex justify-center mb-3">
              {selectedUser.profilePic ? (
                <img
                  src={`http://localhost:5000${selectedUser.profilePic}`}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                  N/A
                </div>
              )}
            </div>

            <input
              type="text"
              value={selectedUser.username}
              onChange={(e) =>
                setSelectedUser({ ...selectedUser, username: e.target.value })
              }
              className="border rounded w-full mb-2 p-2"
            />

            <input
              type="email"
              value={selectedUser.email}
              onChange={(e) =>
                setSelectedUser({ ...selectedUser, email: e.target.value })
              }
              className="border rounded w-full mb-2 p-2"
            />

            <select
              value={selectedUser.role}
              onChange={(e) =>
                setSelectedUser({ ...selectedUser, role: e.target.value })
              }
              className="border rounded w-full mb-2 p-2"
            >
              <option value="USER">User</option>
              <option value="MODERATOR">Moderator</option>
              <option value="ADMIN">Admin</option>
            </select>

            <label className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={selectedUser.isBlocked}
                onChange={(e) =>
                  setSelectedUser({
                    ...selectedUser,
                    isBlocked: e.target.checked,
                  })
                }
              />
              Block User
            </label>

            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                checked={selectedUser.forcedPasswordReset}
                onChange={(e) =>
                  setSelectedUser({
                    ...selectedUser,
                    forcedPasswordReset: e.target.checked,
                  })
                }
              />
              Force Password Reset (default: 123456)
            </label>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setSelectedUser(null)}
                className="bg-gray-500 text-white px-3 py-1 rounded"
              >
                Close
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="bg-green-500 text-white px-3 py-1 rounded"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;


