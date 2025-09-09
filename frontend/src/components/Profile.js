
// export default Profile;
import React, { useState, useEffect } from "react";

const Profile = ({ token, user, handleLogout, handleBack }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEdit, setShowEdit] = useState(false);

  const [editUsername, setEditUsername] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editProfilePic, setEditProfilePic] = useState(null);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("http://localhost:5000/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  const openEditModal = () => {
    if (!profile) return;
    setEditUsername(profile.username);
    setEditEmail(profile.email);
    setEditProfilePic(null);
    setShowEdit(true);
    setSuccessMsg("");
  };

  const handleProfilePicChange = (e) => {
    const file = e.target.files[0];
    if (file) setEditProfilePic(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccessMsg("");
    const formData = new FormData();
    formData.append("username", editUsername);
    formData.append("email", editEmail);
    if (editProfilePic) formData.append("profilePic", editProfilePic);

    try {
      const res = await fetch("http://localhost:5000/profile", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setProfile(data.user);
      setShowEdit(false);
      setEditProfilePic(null);
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="p-4 flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  if (error)
    return (
      <div className="p-4 text-red-500 flex justify-center items-center min-h-screen">
        {error}
      </div>
    );

  return (
    <div className="min-h-screen bg-blue-50 p-4">
      {/* Header with Logout */}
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

      {/* Success Message */}
      {successMsg && (
        <div className="max-w-xl mx-auto mb-4 p-3 bg-green-100 text-green-800 rounded shadow">
          {successMsg}
        </div>
      )}

      {/* Profile Table */}
      <div className="bg-white p-6 rounded-xl shadow max-w-xl mx-auto">
        <div className="flex justify-center mb-4">
          <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-blue-300 shadow-lg">
            <img
              src={
                profile.profilePic
                  ? `http://localhost:5000${profile.profilePic}`
                  : "default-profile.png"
              }
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <tbody>
            <tr className="border-b">
              <td className="font-semibold p-2 w-1/2">Username</td>
              <td className="p-2">{profile.username}</td>
            </tr>
            <tr className="border-b">
              <td className="font-semibold p-2">Email</td>
              <td className="p-2">{profile.email}</td>
            </tr>
            <tr className="border-b">
              <td className="font-semibold p-2">Role</td>
              <td className="p-2">{profile.role}</td>
            </tr>
          </tbody>
        </table>

        <button
          onClick={openEditModal}
          className="mt-6 bg-green-500 text-white px-4 py-2 rounded w-full hover:bg-green-600 transition"
        >
          Edit Profile
        </button>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full relative">
            <h2 className="text-xl font-bold mb-4">Edit Profile</h2>

            <div className="mb-3">
              <label className="block font-semibold mb-1">Username</label>
              <input
                type="text"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                className="w-full border rounded p-2"
              />
            </div>

            <div className="mb-3">
              <label className="block font-semibold mb-1">Email</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full border rounded p-2"
              />
            </div>

            <div className="mb-3">
              <label className="block font-semibold mb-1">Profile Pic</label>
              <input type="file" onChange={handleProfilePicChange} />
              <div className="mt-2 flex justify-center">
                <img
                  src={
                    editProfilePic
                      ? URL.createObjectURL(editProfilePic)
                      : profile.profilePic
                      ? `http://localhost:5000${profile.profilePic}`
                      : "default-profile.png"
                  }
                  alt="Preview"
                  className="w-24 h-24 rounded-full object-cover border"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setShowEdit(false)}
                className="bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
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

export default Profile;
