import React from 'react';
import { Link } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import { getNavLinks } from './Navbar';

function ResponsiveMenu({ showMenu, hasAssignedRooms = false }) {
  return (
    <div
      className={`${
        showMenu ? 'left-0' : '-left-full'
      } fixed top-0 z-50 bg-white dark:bg-gray-900 h-screen w-[75%] md:hidden rounded-r-xl shadow-md flex-col justify-between px-8 pb-6 pt-16 transition-all duration-300`}
    >
      <div className="card">
        <div className="flex items-center justify-start gap-3">
          <FaUserCircle size={50} />
          <div>
            <h1>Hello User</h1>
            <h1>Premier User</h1>
          </div>
        </div>

        {/* Links */}
        <nav className="mt-12">
          <ul className="space-y-4 text-xl">
            {getNavLinks(hasAssignedRooms).map((data) => (
              <li key={data.id}>
                <Link to={data.link}>{data.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

export default ResponsiveMenu;
