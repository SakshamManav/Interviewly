
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logoutThunk } from "../feature/auth/authAPI";
import { useDispatch, useSelector } from "react-redux";

const navItems = [
  { name: "Home", path: "/" },
  { name: "Dashboard", path: "/dashboard" },
];

export default function Navbar() {
	const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const user = useSelector((state) => state.auth.user);

  return (
    <nav className="bg-[#452829] sticky top-0 z-50 w-full shadow">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-3">
        <Link className="text-2xl font-bold text-amber-200" to="/">Interviewly</Link>
        <button
          className="md:hidden flex flex-col justify-center items-center w-10 h-10 focus:outline-none"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <span className={`block w-6 h-0.5 bg-amber-200 mb-1 transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></span>
          <span className={`block w-6 h-0.5 bg-amber-200 mb-1 transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`}></span>
          <span className={`block w-6 h-0.5 bg-amber-200 transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
        </button>
        <div className="hidden md:flex gap-6 items-center">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`text-lg font-medium px-3 py-1 rounded transition-colors duration-200
                ${location.pathname === item.path
                  ? "bg-amber-400/80 text-[#452829] shadow"
                  : "text-amber-100 hover:bg-amber-300/20 hover:text-amber-200"}
              `}
            >
              {item.name}
            </Link>
          ))}
          {/* Profile Icon or Login Button */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 transition-colors"
              >
                <svg
                  className="w-6 h-6 text-amber-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <svg
                  className={`w-4 h-4 text-amber-200 transition-transform ${
                    showProfileMenu ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-[#5a3738] border border-amber-400/20 rounded-lg shadow-lg py-2 z-50">
                  <div className="px-4 py-3 border-b border-amber-400/20">
                    <p className="text-white font-semibold">{user.name}</p>
                    <p className="text-white text-sm">{user.email}</p>
                    <p className="text-white text-sm mt-1">
                      Role: <span className="capitalize">{user.role}</span>
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      await dispatch(logoutThunk());
                      navigate('/login');
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-amber-400/10 text-red-300"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-[#452829] font-semibold rounded-lg shadow transition-colors"
            >
              Login
            </button>
          )}
        </div>
        {/* Mobile menu */}
        {menuOpen && (
          <div className="absolute top-16 left-0 w-full bg-[#452829] flex flex-col gap-2 items-center py-4 shadow-lg md:hidden z-50">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`text-lg font-medium px-3 py-2 rounded transition-colors duration-200 w-full text-center
                  ${location.pathname === item.path
                    ? "bg-amber-400/80 text-[#452829] shadow"
                    : "text-amber-100 hover:bg-amber-300/20 hover:text-amber-200"}
                `}
                onClick={() => setMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            {/* Mobile Profile or Login */}
            {user ? (
              <div className="w-full px-6 py-2">
                <div className="bg-[#5a3738] border border-amber-400/20 rounded-lg py-3 px-4">
                  <p className="text-white font-semibold">{user.name}</p>
                  <p className="text-white text-sm">{user.email}</p>
                  <p className="text-white text-sm mt-1">
                    Role: <span className="capitalize">{user.role}</span>
                  </p>
                  <button
                    onClick={async () => {
                      await dispatch(logoutThunk());
                      navigate('/login');
                    }}
                    className="w-full mt-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  navigate('/login');
                  setMenuOpen(false);
                }}
                className="mx-6 px-4 py-2 bg-amber-400 hover:bg-amber-500 text-[#452829] font-semibold rounded-lg shadow transition-colors"
              >
                Login
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
