import { FaBars, FaTimes } from "react-icons/fa";

function Navbar({
  isOpen,
  toggleSidebar,
  title,
  onLogout,
  user, // 👈 ADD THIS
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        px-5
        h-14
        shadow
        bg-blue-500
        text-white
        fixed
        top-0
        left-0
        right-0
        z-50
      "
    >
      {/* LEFT */}
      <div className="flex items-center gap-3">
        <button onClick={toggleSidebar} className="text-xl md:hidden">
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* TITLE */}
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>

      {/* CENTER (ONLY FOR EMPLOYEE) */}
      {user && (
        <div className="flex items-center gap-3">
          <img
            src={
              user?.profileImage ||
              "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            }
            className="w-9 h-9 rounded-full border-2 border-white"
          />

          <div className="leading-tight">
            <p className="text-sm font-semibold">Welcome {user?.name}</p>

            <p className="text-xs opacity-90">ID: {user?.emp_id}</p>
          </div>
        </div>
      )}

      {/* RIGHT */}
      <button
        onClick={onLogout}
        className="
          bg-white
          text-blue-600
          px-4
          py-1
          rounded
          hover:bg-gray-100
          transition
        "
      >
        Logout
      </button>
    </div>
  );
}

export default Navbar;
