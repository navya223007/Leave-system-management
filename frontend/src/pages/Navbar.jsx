import { FaBars, FaTimes } from "react-icons/fa";

function Navbar({ isOpen, toggleSidebar, title }) {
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

        <h2 className="text-lg font-semibold">{title}</h2>
      </div>

      {/* RIGHT */}
      <button
        className="
          bg-white
          text-blue-600
          px-4
          py-2
          rounded
        "
      >
        Logout
      </button>
    </div>
  );
}

export default Navbar;
