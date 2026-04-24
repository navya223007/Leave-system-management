import { useNavigate } from "react-router-dom";

function Sidebar({ menuItems, isOpen, closeSidebar }) {
  const navigate = useNavigate();

  return (
    <div
      className={`
        bg-gray-800
        text-gray-100
        w-64
        p-5

        fixed
        md:static

        top-14
        left-0
        h-[calc(100vh-56px)]

        z-40
        shadow-lg

        transform
        transition-transform
        duration-300

        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0
      `}
    >
      <ul className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <li
              key={item.path}
              onClick={() => {
                navigate(item.path);
                closeSidebar();
              }}
              className="
  flex
  items-center
  gap-3
  p-3
  rounded
  cursor-pointer
  transition-colors
  duration-200

  hover:bg-blue-100
  hover:text-gray-900
"
            >
              <Icon />
              {item.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default Sidebar;
