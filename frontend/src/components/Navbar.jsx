import React from 'react'
import useAuthUser from '../hooks/useAuthUser';
import { Link, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { BellIcon, LogOutIcon, ShipWheelIcon } from 'lucide-react';
import ThemeSelector from './ThemeSelector';
import { useClerk } from '@clerk/react';





const Navbar = () => {
    const {authUser} = useAuthUser();
    const location = useLocation();
    const isChatPage = location.pathname?.startsWith("/chat");


    const queryClient = useQueryClient();
    const { signOut } = useClerk();

    const handleLogout = async () => {
        try {
            await signOut();
            // ne pas montrer les données de ce compte au prochain utilisateur
            queryClient.clear();
        } catch (error) {
            console.error('Logout error:', error);
            toast.error('Could not log out. Please try again.');
        }
    };

    return (
        <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center px-4 sm:px-6 lg:px-8">
            <div className="container mx-auto">
                <div className="flex items-center justify-end w-full">
                    {/* La sidebar porte déjà le logo sur grand écran, sauf dans le chat */}
                        <div className={isChatPage ? "" : "lg:hidden"}>
                           <Link to="/" aria-label="Streamify" className="flex items-center gap-2.5">
                                <ShipWheelIcon className="size-9 text-primary"/>
                                <span className="hidden sm:inline text-3xl font-bold font-mono text-primary tracking-wider">
                                    Streamify
                                </span>
                            </Link>
                        </div>

                    <div className="flex items-center gap-3 sm:gap-4 ml-auto">
                            <Link to={"/notifications"}>
                                <button className="btn btn-ghost btn-circle">
                                <BellIcon className='h-6 w-6 text-base-content opacity-70'/>
                                </button>
                            </Link>
                            

                            {/*TODO*/}
                            <ThemeSelector/>

                            <div className="avatar">
                                <div className="w-9 rounded-full">
                                    <img src={authUser?.profilePic} alt="User Avatar" rel='noreferrer' />
                                </div>
                            </div>

                            {/*Logout button*/}
                            <button onClick={handleLogout} aria-label="Log out" className="btn btn-ghost btn-circle">
                                <LogOutIcon className='h-6 w-6 text-base-content opacity-70'/>
                            </button>
                            

                    </div>
                </div>
            </div>
        </nav>
    )
};

export default Navbar
