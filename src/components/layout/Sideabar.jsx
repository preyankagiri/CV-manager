// Sideabar.jsx
import { AiOutlineDashboard, AiOutlineUser, AiOutlineFileDone, AiOutlineCalendar, AiOutlineFileText } from 'react-icons/ai';
import { MdPendingActions, MdAssessment } from 'react-icons/md';
import { BiLogOut } from 'react-icons/bi';
import { NavLink } from 'react-router-dom';

function Sideabar() {
    const links = [
        { name: "Dashboard", icon: <AiOutlineDashboard size={20} />, path: "/dashboard" },
        { name: "CV Collection", icon: <AiOutlineFileDone size={20} />, path: "/dashboard/cv-collection" },
        { name: "Assessments", icon: <MdAssessment size={20} />, path: "/dashboard/assessments" },
        { name: "Interview Scheduling", icon: <AiOutlineCalendar size={20} />, path: "/dashboard/interviews" },
        { name: "Offer Management", icon: <AiOutlineFileText size={20} />, path: "/dashboard/offers" },
        { name: "Profile", icon: <AiOutlineUser size={20} />, path: "/dashboard/profile" },
        { name: "Logout", icon: <BiLogOut size={20} />, path: "/logout" },
    ];

    return (
        <aside className="fixed top-16 left-0 w-60 h-screen bg-cyan-700 shadow-lg p-5 flex flex-col gap-4 text-white overflow-y-auto">
            <h2 className="text-xl font-bold mb-6">Menu</h2>
            {links.map((link, idx) => (
                <NavLink
                    key={idx}
                    to={link.path}
                    className={({ isActive }) =>
                        `flex items-center gap-3 p-2 rounded-lg hover:bg-cyan-600 transition ${isActive ? 'bg-cyan-600' : ''
                        }`
                    }
                >
                    {link.icon}
                    <span>{link.name}</span>
                </NavLink>
            ))}
        </aside>
    );
}

export default Sideabar;