
// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";


// function Dashboard({ user, handleLogout, token }) {
//   const navigate = useNavigate();
//   const [notifications, setNotifications] = useState([]);
//   const [showModal, setShowModal] = useState(false);


// useEffect(() => {
//   if (!token) return;
//   fetch("http://localhost:5000/api/notifications", {
//     headers: { Authorization: `Bearer ${token}` },
//   })
//     .then((res) => res.json())
//     .then((resData) => {
//       console.log("Notifications from server:", resData);
//       setNotifications(resData.data || []);
//     })
//     .catch((err) => console.error("Error fetching notifications:", err));
// }, [token]);

//   const handleNavigation = (path) => {
//     navigate(path);
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 flex flex-col">
//       {/* Navbar */}
//       <nav className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center shadow-lg">
//         <h1 className="text-xl font-bold">Messaging App</h1>
//         <div className="flex items-center gap-6">
//           {/* 🔔 Notification Bell with Count */}
//           <button className="relative" onClick={() => setShowModal(true)}>
//             <span className="material-icons text-2xl">Notifications</span>
//             {notifications.length > 0 && (
//               <span className="absolute -top-1 -right-2 bg-red-500 text-xs text-white px-2 py-0.5 rounded-full">
//                 {notifications.length}
//               </span>
//             )}
//           </button>       


//           <span className="text-lg">Welcome, {user?.username || "User"} 👋</span>

//           <button
//             onClick={handleLogout}
//             className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-200"
//           >
//             Logout
//           </button>
//         </div>
//       </nav>

//       {/* Main Dashboard Content */}
//       <div className="flex flex-col items-center justify-center flex-1 gap-6 mt-10">
//         <h2 className="text-2xl font-semibold">Dashboard</h2>

//         <div className="grid grid-cols-1 gap-6">
//           <button
//             onClick={() => handleNavigation("/chat")}
//             className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-medium shadow-md"
//           >
//             Messages
//           </button>
//           <button
//             onClick={() => handleNavigation("/profile")}
//             className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-4 rounded-lg text-lg font-medium shadow-md"
//           >
//             Profile
//           </button>

//           {/* Admin Extra */}
//           {user?.role?.toUpperCase() === "ADMIN" && (
//             <button
//               onClick={() => handleNavigation("/admin")}
//               className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-lg text-lg font-medium shadow-md"
//             >
//               User Management
//             </button>
//           )}
//         </div>
//       </div>

//       {/* 🔔 Notifications Modal */}
//       {showModal && (
//         <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
//           <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-6 relative">
//             {/* Close Button */}
//             <button
//               className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
//               onClick={() => setShowModal(false)}
//             >
//               ✖
//             </button>

//             <h2 className="text-xl font-semibold mb-4">Notifications</h2>

//             {notifications.length === 0 ? (
//               <p className="text-gray-500">No new notifications</p>
//             ) : (
//               <ul className="space-y-3 max-h-80 overflow-y-auto">
//                 {notifications.map((n) => (
//                   <li
//                     key={n.id}
//                     className="flex items-center gap-3 bg-gray-100 p-3 rounded-lg hover:bg-gray-200 transition"
//                   >
//                     <img
//                       // src={n.senderProfilePic || "/default-avatar.png"}
//                       // src={n.senderProfilePic || "/default-avatar.png"}
//                       src={`http://localhost:5000${n.senderProfilePic}`}
//                       alt={n.senderUsername || "User"}
//                       className="w-10 h-10 rounded-full object-cover"
//                     />
//                     <div>
//                       <p className="text-gray-800">
//                         <span className="font-semibold">
//                           {n.senderUsername || "Someone"}
//                         </span>{" Message to you  "}
//                         {n.text}
//                       </p>
//                       <span className="text-gray-500 text-sm">
//                         {new Date(n.createdAt).toLocaleString()}
//                       </span>
//                     </div>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default Dashboard;
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard({ user, handleLogout, token }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:5000/api/notifications", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((resData) => {
        console.log("Notifications from server:", resData);
        setNotifications(resData.data || []);
      })
      .catch((err) => console.error("Error fetching notifications:", err));
  }, [token]);

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white px-4 sm:px-6 py-4 flex flex-col sm:flex-row justify-between items-center shadow-lg gap-3 sm:gap-0">
        <h1 className="text-xl font-bold">Messaging App</h1>
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6 w-full sm:w-auto">
          {/* 🔔 Notification Bell with Count */}
          <button className="relative" onClick={() => setShowModal(true)}>
            <span className="material-icons text-2xl">Notifications</span>
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-xs text-white px-2 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </button>

          <span className="text-lg truncate text-center">
            Welcome, {user?.username || "User"} 👋
          </span>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-200 w-full sm:w-auto"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Dashboard Content */}
      <div className="flex flex-col items-center justify-center flex-1 gap-6 mt-6 px-4 sm:px-0">
        <h2 className="text-2xl font-semibold text-center">Dashboard</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
          <button
            onClick={() => handleNavigation("/chat")}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-4 rounded-lg text-lg font-medium shadow-md w-full"
          >
            Messages
          </button>
          <button
            onClick={() => handleNavigation("/profile")}
            className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-4 rounded-lg text-lg font-medium shadow-md w-full"
          >
            Profile
          </button>

          {/* Admin Extra */}
          {user?.role?.toUpperCase() === "ADMIN" && (
            <button
              onClick={() => handleNavigation("/admin")}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-4 rounded-lg text-lg font-medium shadow-md w-full sm:col-span-2"
            >
              User Management
            </button>
          )}
        </div>
      </div>

      {/* 🔔 Notifications Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50 px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-6 relative">
            {/* Close Button */}
            <button
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
              onClick={() => setShowModal(false)}
            >
              ✖
            </button>

            <h2 className="text-xl font-semibold mb-4 text-center">Notifications</h2>

            {notifications.length === 0 ? (
              <p className="text-gray-500 text-center">No new notifications</p>
            ) : (
              <ul className="space-y-3 max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className="flex items-center gap-3 bg-gray-100 p-3 rounded-lg hover:bg-gray-200 transition"
                  >
                    <img
                      src={`http://localhost:5000${n.senderProfilePic}`}
                      alt={n.senderUsername || "User"}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <p className="text-gray-800 text-sm sm:text-base">
                        <span className="font-semibold">
                          {n.senderUsername || "Someone"}
                        </span>{" "}
                        sent you a message: {n.text}
                      </p>
                      <span className="text-gray-500 text-xs sm:text-sm">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
