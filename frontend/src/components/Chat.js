

import React, { useEffect, useState } from "react";

const defaultAvatar = "https://via.placeholder.com/40";

function Chat({ user, token, socket, handleLogout }) {
  const [users, setUsers] = useState([]);
  const [receiver, setReceiver] = useState(null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");

  // Load all users
  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:5000/api/users", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error(err));
  }, [token]);

  // Load messages with selected user
  useEffect(() => {
    if (!receiver || !token) return;
    fetch(`http://localhost:5000/api/messages/${receiver.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMessages(data))
      .catch((err) => console.error(err));
  }, [receiver, token]);

  // Socket listener
  useEffect(() => {
    if (!socket) return;
    socket.on("newMessage", (msg) => {
      if (
        (msg.senderId === user.id && msg.receiverId === receiver?.id) ||
        (msg.receiverId === user.id && msg.senderId === receiver?.id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return () => socket.off("newMessage");
  }, [socket, receiver, user]);

  const sendMessage = () => {
    if (!content.trim() || !receiver) return;
    socket.emit("sendMessage", {
      senderId: user.id,
      receiverId: receiver.id,
      content,
    });
    setContent("");
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-lg">
        <h1 className="text-xl font-bold">Messages</h1>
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

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar: Users */}
        <div className="w-1/4 bg-gray-100 p-4 border-r overflow-y-auto">
          <h2 className="text-lg font-bold mb-2">Users</h2>
          {users.map((u) => (
            <div
              key={u.id}
              className={`flex items-center gap-2 p-2 cursor-pointer rounded ${
                receiver?.id === u.id ? "bg-blue-200" : "hover:bg-gray-200"
              }`}
              onClick={() => setReceiver(u)}
            >
              {
              }
             <img
                  src={`http://localhost:5000${u.profilePic}`}
                  alt={u.username}
                 className="w-10 h-10 rounded-full object-cover"
                />
              <span>{u.username}</span>
            </div>
          ))}
        </div>

        {/* Chat Window */}
        <div className="flex-1 flex flex-col">
          {receiver ? (
            <>
              <div className="flex items-center p-4 border-b bg-gray-50 font-semibold gap-2">
                <img
                  src={receiver.profilePic ? `http://localhost:5000${receiver.profilePic}` : defaultAvatar}
                  alt={receiver.username}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <span>Chat with {receiver.username}</span>
              </div>
              <div className="flex-1 p-4 overflow-y-auto">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`mb-2 flex ${
                      msg.senderId === user.id ? "justify-end" : "justify-start"
                    }`}
                  >
                    <span
                      className={`inline-block px-3 py-2 rounded-lg max-w-xs break-words ${
                        msg.senderId === user.id
                          ? "bg-blue-500 text-white"
                          : "bg-gray-300 text-black"
                      }`}
                    >
                      {msg.content}
                    </span>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t flex gap-2">
                <input
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 border rounded px-3 py-2"
                  placeholder="Type a message..."
                />
                <button
                  onClick={sendMessage}
                  className="bg-green-500 text-white px-4 py-2 rounded"
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center flex-1">
              <p className="text-gray-500">Select a user to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Chat;
