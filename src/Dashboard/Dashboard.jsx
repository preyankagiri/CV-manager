import React from "react";
import { Outlet, Navigate } from "react-router-dom";
import Header from '../components/layout/Header'
import Sideabar from '../components/layout/Sideabar'

const Dashboard = () => {
    const isLoggedIn = !!localStorage.getItem('token'); // ← check localStorage

    if (!isLoggedIn) return <Navigate to="/" />;

    return (
        <>
            <Header />
            <div className="flex">
                <Sideabar />
                <main className="flex-1 ml-60 mt-16 p-5">
                    <Outlet />
                </main>
            </div>
        </>
    );
};

export default Dashboard;