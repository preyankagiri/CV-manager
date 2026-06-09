import React from "react";
import { useDispatch } from "react-redux";
import { deleteCvAsync } from "../cv/cvSlice";

const CvTable = ({ cvs = [], onEdit, onView, onUpdate }) => {
    const dispatch = useDispatch();

    if (!Array.isArray(cvs) || cvs.length === 0) return <div className="text-center p-4">No CVs found.</div>;

    const handleDelete = async (cv) => {
        if (!cv?._id) return;
        if (!window.confirm(`Are you sure you want to delete CV: ${cv.name}?`)) return;

        try {
            await dispatch(deleteCvAsync(cv._id)).unwrap();
            if (onUpdate) onUpdate(null, cv._id);
        } catch (err) {
            console.error("Delete failed:", err);
            alert(err?.message || "Failed to delete CV");
        }
    };

    return (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <table className="w-full border-collapse">
                <thead className="bg-cyan-600 text-white">
                    <tr>
                        <th className="p-3 text-left">Id</th>
                        <th className="p-3 text-left">Name</th>
                        <th className="p-3 text-left">Email</th>
                        <th className="p-3 text-left">Technology</th>
                        <th className="p-3 text-left">Status</th>
                        <th className="p-3 text-left">Level</th>
                        <th className="p-3 text-left">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {cvs.map((cv) => (
                        <tr key={cv._id || cv.email} className="border-b hover:bg-gray-100">
                            <td className="p-3">{cv._id}</td>
                            <td className="p-3">{cv.name}</td>
                            <td className="p-3">{cv.email}</td>
                            <td className="p-3">{Array.isArray(cv.technology) ? cv.technology.join(", ") : cv.technology}</td>
                            <td className="p-3">{cv.status}</td>
                            <td className="p-3">{cv.level}</td>
                            <td className="p-3 flex gap-2">
                                {onView && <button onClick={() => onView(cv)} className="bg-blue-500 text-white px-3 py-1 rounded">View</button>}
                                {onEdit && <button onClick={() => onEdit(cv)} className="bg-green-600 text-white px-3 py-1 rounded">Edit</button>}
                                <button onClick={() => handleDelete(cv)} className="bg-red-600 text-white px-2 py-1 rounded">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default CvTable;
