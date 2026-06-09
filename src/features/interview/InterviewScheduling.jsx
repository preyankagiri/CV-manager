import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchInterviewsAsync,
    scheduleInterviewAsync,
    updateInterviewAsync,
    deleteInterviewAsync
} from './InterviewSlice'
import { fetchEligibleCvsAsync } from '../Assessments/AssessmentSlice'
import { AiOutlineCalendar, AiOutlineClockCircle, AiOutlineDelete, AiOutlineEdit, AiOutlineSave, AiOutlineClose } from "react-icons/ai";

const InterviewScheduling = () => {
    const dispatch = useDispatch();
    const { interviews, loading, error } = useSelector((state) => state.interview);
    const { eligibleCvs } = useSelector((state) => state.assessment);

    const [showForm, setShowForm] = useState(false);
    const [editingInterview, setEditingInterview] = useState(null);
    const [formData, setFormData] = useState({
        cvId: "",
        interviewType: "first-interview",
        date: "",
        time: "",
        location: "",
        meetingLink: "",
        interviewerName: "",
        interviewerEmail: "",
        notes: ""
    });

    useEffect(() => {
        dispatch(fetchInterviewsAsync());
        dispatch(fetchEligibleCvsAsync());
    }, [dispatch]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingInterview) {
                await dispatch(updateInterviewAsync({
                    id: editingInterview._id,
                    data: formData
                })).unwrap();
                alert("Interview updated successfully!");
            } else {
                await dispatch(scheduleInterviewAsync(formData)).unwrap();
                alert("Interview scheduled successfully!");
            }
            resetForm();
            setShowForm(false);
        } catch (err) {
            alert(`Failed to ${editingInterview ? 'update' : 'schedule'} interview: ${err.message || err}`);
        }
    };

    const handleEdit = (interview) => {
        setEditingInterview(interview);
        setFormData({
            cvId: interview.cvId._id,
            interviewType: interview.interviewType,
            date: interview.date,
            time: interview.time,
            location: interview.location || "",
            meetingLink: interview.meetingLink || "",
            interviewerName: interview.interviewerName,
            interviewerEmail: interview.interviewerEmail,
            notes: interview.notes || ""
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this interview?")) {
            try {
                await dispatch(deleteInterviewAsync(id)).unwrap();
                alert("Interview deleted successfully");
            } catch (err) {
                alert(`Failed to delete interview: ${err.message || err}`);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            cvId: "",
            interviewType: "first-interview",
            date: "",
            time: "",
            location: "",
            meetingLink: "",
            interviewerName: "",
            interviewerEmail: "",
            notes: ""
        });
        setEditingInterview(null);
    };

    const getStatusColor = (interview) => {
        if (interview.status === "completed") return "bg-green-100 text-green-800";
        if (interview.status === "cancelled") return "bg-red-100 text-red-800";

        const interviewDate = new Date(interview.date);
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        if (interviewDate < now) return "bg-gray-100 text-gray-800";

        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (interviewDate.toDateString() === tomorrow.toDateString()) return "bg-orange-100 text-orange-800";
        return "bg-blue-100 text-blue-800";
    };

    const getStatusText = (interview) => {
        if (interview.status === "completed") return "Completed";
        if (interview.status === "cancelled") return "Cancelled";

        const interviewDate = new Date(interview.date);
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        if (interviewDate < now) return "Past";

        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (interviewDate.toDateString() === tomorrow.toDateString()) return "Tomorrow";
        return "Scheduled";
    };

    const upcomingInterviews = interviews.filter(i => {
        const interviewDate = new Date(i.date);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return interviewDate >= now && i.status === "scheduled";
    });

    const pastInterviews = interviews.filter(i => {
        const interviewDate = new Date(i.date);
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return interviewDate < now || i.status === "completed" || i.status === "cancelled";
    });

    return (
        <div className="p-6">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Interview Scheduling</h1>
                    <p className="text-gray-600 mt-2">Schedule and manage candidate interviews</p>
                </div>
                <button
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                    className="bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 transition flex items-center gap-2"
                >
                    <AiOutlineCalendar size={20} />
                    Schedule Interview
                </button>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}

            {/* Interview Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                            <h3 className="text-xl font-bold">
                                {editingInterview ? "Edit Interview" : "Schedule Interview"}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowForm(false);
                                    resetForm();
                                }}
                                className="text-gray-600 hover:text-gray-800 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Candidate Selection */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Select Candidate *</label>
                                <select
                                    value={formData.cvId}
                                    onChange={(e) => setFormData({ ...formData, cvId: e.target.value })}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    required
                                    disabled={editingInterview}
                                >
                                    <option value="">-- Select a candidate --</option>
                                    {eligibleCvs.map((cv) => (
                                        <option key={cv._id} value={cv._id}>
                                            {cv.name} ({cv.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Interview Type */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Interview Type *</label>
                                <select
                                    value={formData.interviewType}
                                    onChange={(e) => setFormData({ ...formData, interviewType: e.target.value })}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    required
                                >
                                    <option value="first-interview">First Interview</option>
                                    <option value="second-interview">Second Interview</option>
                                    <option value="third-interview">Third Interview</option>
                                </select>
                            </div>

                            {/* Date and Time */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Date *</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Time *</label>
                                    <input
                                        type="time"
                                        value={formData.time}
                                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Location and Meeting Link */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Location *</label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        placeholder="Office/Room Number"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Meeting Link</label>
                                    <input
                                        type="url"
                                        value={formData.meetingLink}
                                        onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        placeholder="Zoom/Teams/Meet link"
                                    />
                                </div>
                            </div>

                            {/* Interviewer Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Interviewer Name *</label>
                                    <input
                                        type="text"
                                        value={formData.interviewerName}
                                        onChange={(e) => setFormData({ ...formData, interviewerName: e.target.value })}
                                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Interviewer Email *</label>
                                    <input
                                        type="email"
                                        value={formData.interviewerEmail}
                                        onChange={(e) => setFormData({ ...formData, interviewerEmail: e.target.value })}
                                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-medium mb-2">Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    rows="3"
                                    placeholder="Additional notes or instructions..."
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 transition disabled:bg-gray-400 flex items-center justify-center gap-2"
                                >
                                    <AiOutlineSave />
                                    {editingInterview ? "Update Interview" : "Schedule Interview"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        resetForm();
                                    }}
                                    className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Upcoming Interviews */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Upcoming Interviews</h2>
                {upcomingInterviews.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                        <AiOutlineCalendar className="mx-auto text-5xl mb-3 text-gray-400" />
                        <p>No upcoming interviews scheduled</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingInterviews.map((interview) => (
                            <div key={interview._id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h4 className="font-semibold text-lg">{interview.candidateName}</h4>
                                        <p className="text-sm text-gray-600 capitalize">
                                            {interview.interviewType.replace("-", " ")}
                                        </p>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(interview)}`}>
                                        {getStatusText(interview)}
                                    </span>
                                </div>

                                <div className="space-y-2 text-sm mb-4">
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <AiOutlineCalendar />
                                        {new Date(interview.date).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <AiOutlineClockCircle />
                                        {interview.time}
                                    </div>
                                    <div className="text-gray-600">
                                        <strong>Interviewer:</strong> {interview.interviewerName}
                                    </div>
                                    <div className="text-gray-600">
                                        <strong>Location:</strong> {interview.location}
                                    </div>
                                    {interview.meetingLink && (
                                        <a
                                            href={interview.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-cyan-600 hover:underline block truncate"
                                        >
                                            Join Meeting
                                        </a>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(interview)}
                                        className="flex-1 flex items-center justify-center gap-1 bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 transition text-sm"
                                    >
                                        <AiOutlineEdit /> Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(interview._id)}
                                        className="flex items-center justify-center gap-1 bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 transition text-sm"
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Past Interviews */}
            {pastInterviews.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">Past Interviews</h2>
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Candidate</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Interviewer</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {pastInterviews.map((interview) => (
                                    <tr key={interview._id}>
                                        <td className="px-6 py-4 whitespace-nowrap">{interview.candidateName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap capitalize text-sm">
                                            {interview.interviewType.replace("-", " ")}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {new Date(interview.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{interview.interviewerName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(interview)}`}>
                                                {getStatusText(interview)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <button
                                                onClick={() => handleDelete(interview._id)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                <AiOutlineDelete size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InterviewScheduling;