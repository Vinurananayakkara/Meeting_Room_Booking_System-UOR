import React from 'react'
import {Link} from "react-router-dom";

const SideNav = () => {
    return (
        <div className="w-64 h-screen bg-[#1E4263] px-4 py-10">
            <div className="w-full">
                <Link to="">
                <div className="w-full h-12 bg-[#385a79] text-white rounded-md hover:bg-[#32516e]  flex items-center gap-2 shadow-2xl">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                         stroke="currentColor" className="size-6 ml-16">
                        <path strokeLinecap="round" strokeLinejoin="round"
                              d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6"/>
                    </svg>
                    <span>Dashboard</span>
                </div>
                </Link>

                <Link to="user">
                <div className="w-full h-12 bg-[#385a79]  text-white rounded-md hover:bg-[#32516e]  flex items-center gap-2 mt-4 shadow-2xl">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5}
                         stroke="currentColor" className="size-6 ml-16">
                        <path strokeLinecap="round" strokeLinejoin="round"
                              d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"/>
                    </svg>
                    <span>Users</span>
                </div>
                </Link>


            </div>
        </div>
    )
}
export default SideNav
