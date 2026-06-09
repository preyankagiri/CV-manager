import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAssessmentsAsync, deleteAssessmentAsync, uploadAssessmentAsync } from "./AssessmentSlice";
import { AiOutlineEye, AiOutlineEdit, AiOutlineDelete, AiOutlineDownload, AiOutlineSave, AiOutlineClose } from "react-icons/ai";

const API_BASE = import.meta.env.VITE_BASE_URL;

const AssessmentViewer = ({ cvId, candidateName }) => {
    const dispatch = useDispatch();
    const { assessments, loading, error } = useSelector((state) => state.assessment);
    const [selectedAssessment, setSelectedAssessment] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState(null);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (cvId) {
            dispatch(fetchAssessmentsAsync(cvId));
        }
    }, [dispatch, cvId]);

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this assessment?")) {
            try {
                await dispatch(deleteAssessmentAsync(id)).unwrap();
                alert("Assessment deleted successfully");
            } catch (err) {
                alert(`Failed to delete assessment: ${err.message || err}`);
            }
        }
    };

    const viewDetails = (assessment) => {
        setSelectedAssessment(assessment);
        setEditMode(false);
        setShowModal(true);
    };

    const startEdit = (assessment) => {
        setEditData({
            cvId: assessment.cvId,
            interviewType: assessment.interviewType,
            behavioralScore: Math.round(assessment.behavioralScore / 10), // Convert back to 0-10
            technicalScore: Math.round(assessment.technicalScore / 10),
            softSkillsScore: Math.round(assessment.softSkillsScore / 10),
            communicationScore: Math.round(assessment.communicationScore / 10),
            problemSolvingScore: Math.round(assessment.problemSolvingScore / 10),
            behavioralNotes: assessment.behavioralNotes || "",
            technicalNotes: assessment.technicalNotes || "",
            softSkillsNotes: assessment.softSkillsNotes || "",
            communicationNotes: assessment.communicationNotes || "",
            problemSolvingNotes: assessment.problemSolvingNotes || "",
            overallFeedback: assessment.overallFeedback || "",
            recommendation: assessment.recommendation || "neutral",
            testRemarks: assessment.testRemarks || "",
        });
        setSelectedAssessment(assessment);
        setEditMode(true);
        setShowModal(true);
    };

    const handleUpdate = async () => {
        if (!editData.overallFeedback.trim()) {
            alert("Please provide overall feedback");
            return;
        }

        setUpdating(true);

        const formData = new FormData();
        formData.append("cvId", editData.cvId);
        formData.append("interviewType", editData.interviewType);
        formData.append("overallFeedback", editData.overallFeedback.trim());
        formData.append("recommendation", editData.recommendation);

        // Convert scores from 0-10 to 0-100
        formData.append("behavioralScore", String(editData.behavioralScore * 10));
        formData.append("technicalScore", String(editData.technicalScore * 10));
        formData.append("softSkillsScore", String(editData.softSkillsScore * 10));
        formData.append("communicationScore", String(editData.communicationScore * 10));
        formData.append("problemSolvingScore", String(editData.problemSolvingScore * 10));

        formData.append("behavioralNotes", editData.behavioralNotes || "");
        formData.append("technicalNotes", editData.technicalNotes || "");
        formData.append("softSkillsNotes", editData.softSkillsNotes || "");
        formData.append("communicationNotes", editData.communicationNotes || "");
        formData.append("problemSolvingNotes", editData.problemSolvingNotes || "");

        if (selectedAssessment.testFile) {
            formData.append("testName", selectedAssessment.testName);
        }
        if (editData.testRemarks) {
            formData.append("testRemarks", editData.testRemarks);
        }

        try {
            await dispatch(uploadAssessmentAsync(formData)).unwrap();
            alert("Assessment updated successfully!");
            setEditMode(false);
            setShowModal(false);
            dispatch(fetchAssessmentsAsync(cvId)); // Refresh the list
        } catch (err) {
            alert(`Failed to update assessment: ${err.message || err}`);
        } finally {
            setUpdating(false);
        }
    };

    const downloadTestFile = (assessmentId, testName) => {
        const token = localStorage.getItem("token");
        const url = `${API_BASE}/assessment/${assessmentId}/test-file?token=${token}`;
        window.open(url, "_blank");
    };

    const getRecommendationBadge = (recommendation) => {
        const colors = {
            hire: "bg-green-100 text-green-800",
            proceed: "bg-blue-100 text-blue-800",
            reject: "bg-red-100 text-red-800",
            hold: "bg-yellow-100 text-yellow-800",
            pending: "bg-gray-100 text-gray-800",
        };
        return colors[recommendation] || colors.pending;
    };

    const calculateAverageScore = (assessment) => {
        const scores = [
            assessment.behavioralScore,
            assessment.technicalScore,
            assessment.softSkillsScore,
            assessment.communicationScore,
            assessment.problemSolvingScore,
        ];
        const sum = scores.reduce((a, b) => a + b, 0);
        return (sum / scores.length).toFixed(1);
    };

    if (loading) {
        return <div className="p-6">Loading assessments...</div>;
    }

    if (error) {
        return (
            <div className="p-6">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    Error: {error}
                </div>
            </div>
        );
    }

    if (!assessments || assessments.length === 0) {
        return (
            <div className="p-6 text-center text-gray-500">
                <p>No assessments found for {candidateName}.</p>
                <p className="text-sm mt-2">Upload an assessment to get started.</p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h3 className="text-xl font-bold mb-4">
                Assessment History for {candidateName}
            </h3>

            <div className="space-y-4">
                {assessments.map((assessment) => (
                    <div
                        key={assessment._id}
                        className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition"
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h4 className="font-semibold text-lg capitalize">
                                    {assessment.interviewType.replace("-", " ")}
                                </h4>
                                <p className="text-sm text-gray-600">
                                    Assessed by: {assessment.assessorName}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {new Date(assessment.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${getRecommendationBadge(
                                    assessment.recommendation
                                )}`}
                            >
                                {assessment.recommendation}
                            </span>
                        </div>

                        {/* Score Summary */}
                        <div className="grid grid-cols-3 gap-4 mb-3">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-cyan-600">
                                    {calculateAverageScore(assessment)}
                                </div>
                                <div className="text-xs text-gray-600">Average Score</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">
                                    {assessment.technicalScore}
                                </div>
                                <div className="text-xs text-gray-600">Technical</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">
                                    {assessment.behavioralScore}
                                </div>
                                <div className="text-xs text-gray-600">Behavioral</div>
                            </div>
                        </div>

                        {/* Test File */}
                        {assessment.testFile && (
                            <div className="bg-gray-50 rounded p-2 mb-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">
                                        📎 {assessment.testName}
                                    </span>
                                    <button
                                        onClick={() =>
                                            downloadTestFile(assessment._id, assessment.testName)
                                        }
                                        className="text-cyan-600 hover:text-cyan-800 text-sm flex items-center gap-1"
                                    >
                                        <AiOutlineDownload /> View
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 mt-3">
                            <button
                                onClick={() => viewDetails(assessment)}
                                className="flex-1 flex items-center justify-center gap-2 bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700 transition text-sm"
                            >
                                <AiOutlineEye /> View Details
                            </button>
                            <button
                                onClick={() => startEdit(assessment)}
                                className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
                            >
                                <AiOutlineEdit /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(assessment._id)}
                                className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition text-sm"
                            >
                                <AiOutlineDelete /> Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Details/Edit Modal */}
            {showModal && selectedAssessment && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                            <h3 className="text-xl font-bold">
                                {editMode ? "Edit Assessment" : "Assessment Details"}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setEditMode(false);
                                }}
                                className="text-gray-600 hover:text-gray-800 text-2xl"
                            >
                                ×
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {editMode ? (
                                // EDIT MODE
                                <>
                                    {/* Scores */}
                                    <div>
                                        <h4 className="font-semibold mb-3">Scores (0-10)</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                            {[
                                                { label: "Behavioral", key: "behavioralScore" },
                                                { label: "Technical", key: "technicalScore" },
                                                { label: "Soft Skills", key: "softSkillsScore" },
                                                { label: "Communication", key: "communicationScore" },
                                                { label: "Problem Solving", key: "problemSolvingScore" },
                                            ].map((item) => (
                                                <div key={item.key}>
                                                    <label className="block text-xs font-medium mb-1">{item.label}</label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="10"
                                                        step="0.5"
                                                        value={editData[item.key]}
                                                        onChange={(e) =>
                                                            setEditData({
                                                                ...editData,
                                                                [item.key]: Math.min(Math.max(Number(e.target.value), 0), 10),
                                                            })
                                                        }
                                                        className="w-full border rounded px-2 py-1 text-sm"
                                                    />
                                                    <span className="text-xs text-gray-500">= {editData[item.key] * 10}/100</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Notes */}
                                    <div>
                                        <h4 className="font-semibold mb-3">Detailed Notes</h4>
                                        <div className="space-y-3">
                                            {[
                                                { label: "Behavioral", key: "behavioralNotes" },
                                                { label: "Technical", key: "technicalNotes" },
                                                { label: "Soft Skills", key: "softSkillsNotes" },
                                                { label: "Communication", key: "communicationNotes" },
                                                { label: "Problem Solving", key: "problemSolvingNotes" },
                                            ].map((item) => (
                                                <div key={item.key}>
                                                    <label className="block text-sm font-medium mb-1">{item.label}</label>
                                                    <textarea
                                                        value={editData[item.key]}
                                                        onChange={(e) =>
                                                            setEditData({ ...editData, [item.key]: e.target.value })
                                                        }
                                                        className="w-full border rounded px-3 py-2 text-sm"
                                                        rows="2"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Test Remarks */}
                                    {selectedAssessment.testFile && (
                                        <div>
                                            <h4 className="font-semibold mb-2">Test Remarks</h4>
                                            <textarea
                                                value={editData.testRemarks}
                                                onChange={(e) =>
                                                    setEditData({ ...editData, testRemarks: e.target.value })
                                                }
                                                className="w-full border rounded px-3 py-2 text-sm"
                                                rows="2"
                                            />
                                        </div>
                                    )}

                                    {/* Overall Feedback */}
                                    <div>
                                        <h4 className="font-semibold mb-2">Overall Feedback *</h4>
                                        <textarea
                                            value={editData.overallFeedback}
                                            onChange={(e) =>
                                                setEditData({ ...editData, overallFeedback: e.target.value })
                                            }
                                            className="w-full border rounded px-3 py-2 text-sm"
                                            rows="4"
                                            required
                                        />
                                    </div>

                                    {/* Recommendation */}
                                    <div>
                                        <h4 className="font-semibold mb-2">Recommendation *</h4>
                                        <select
                                            value={editData.recommendation}
                                            onChange={(e) =>
                                                setEditData({ ...editData, recommendation: e.target.value })
                                            }
                                            className="w-full border rounded px-3 py-2"
                                        >
                                            <option value="strongly-recommend">Strongly Recommend</option>
                                            <option value="recommend">Recommend</option>
                                            <option value="neutral">Neutral</option>
                                            <option value="not-recommend">Not Recommend</option>
                                            <option value="reject">Reject</option>
                                        </select>
                                    </div>
                                </>
                            ) : (
                                // VIEW MODE
                                <>
                                    {/* Scores */}
                                    <div>
                                        <h4 className="font-semibold mb-3">Scores</h4>
                                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                            {[
                                                { label: "Behavioral", value: selectedAssessment.behavioralScore },
                                                { label: "Technical", value: selectedAssessment.technicalScore },
                                                { label: "Soft Skills", value: selectedAssessment.softSkillsScore },
                                                { label: "Communication", value: selectedAssessment.communicationScore },
                                                { label: "Problem Solving", value: selectedAssessment.problemSolvingScore },
                                            ].map((item) => (
                                                <div key={item.label} className="text-center p-3 bg-gray-50 rounded">
                                                    <div className="text-2xl font-bold text-cyan-600">{item.value}</div>
                                                    <div className="text-xs text-gray-600">{item.label}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Notes */}
                                    <div>
                                        <h4 className="font-semibold mb-3">Detailed Notes</h4>
                                        <div className="space-y-3">
                                            {[
                                                { label: "Behavioral", value: selectedAssessment.behavioralNotes },
                                                { label: "Technical", value: selectedAssessment.technicalNotes },
                                                { label: "Soft Skills", value: selectedAssessment.softSkillsNotes },
                                                { label: "Communication", value: selectedAssessment.communicationNotes },
                                                { label: "Problem Solving", value: selectedAssessment.problemSolvingNotes },
                                            ].map((item) => (
                                                item.value && (
                                                    <div key={item.label} className="border-l-4 border-cyan-500 pl-3">
                                                        <div className="font-medium text-sm text-gray-700">{item.label}</div>
                                                        <div className="text-sm text-gray-600 mt-1">{item.value}</div>
                                                    </div>
                                                )
                                            ))}
                                        </div>
                                    </div>

                                    {/* Test Info */}
                                    {selectedAssessment.testFile && (
                                        <div>
                                            <h4 className="font-semibold mb-3">Test Information</h4>
                                            <div className="bg-gray-50 rounded p-4">
                                                <p className="font-medium">{selectedAssessment.testName}</p>
                                                {selectedAssessment.testRemarks && (
                                                    <p className="text-sm text-gray-600 mt-2">
                                                        {selectedAssessment.testRemarks}
                                                    </p>
                                                )}
                                                <button
                                                    onClick={() =>
                                                        downloadTestFile(
                                                            selectedAssessment._id,
                                                            selectedAssessment.testName
                                                        )
                                                    }
                                                    className="mt-3 text-cyan-600 hover:text-cyan-800 text-sm flex items-center gap-1"
                                                >
                                                    <AiOutlineDownload /> View Test File
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Overall Feedback */}
                                    <div>
                                        <h4 className="font-semibold mb-2">Overall Feedback</h4>
                                        <div className="bg-gray-50 rounded p-4 text-sm text-gray-700">
                                            {selectedAssessment.overallFeedback}
                                        </div>
                                    </div>

                                    {/* Recommendation */}
                                    <div>
                                        <h4 className="font-semibold mb-2">Recommendation</h4>
                                        <span
                                            className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${getRecommendationBadge(
                                                selectedAssessment.recommendation
                                            )}`}
                                        >
                                            {selectedAssessment.recommendation}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="sticky bottom-0 bg-gray-50 p-4 border-t flex gap-3">
                            {editMode ? (
                                <>
                                    <button
                                        onClick={handleUpdate}
                                        disabled={updating}
                                        className="flex-1 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400 flex items-center justify-center gap-2"
                                    >
                                        <AiOutlineSave /> {updating ? "Saving..." : "Save Changes"}
                                    </button>
                                    <button
                                        onClick={() => setEditMode(false)}
                                        className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-100 transition flex items-center gap-2"
                                    >
                                        <AiOutlineClose /> Cancel
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={() => startEdit(selectedAssessment)}
                                        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex items-center gap-2"
                                    >
                                        <AiOutlineEdit /> Edit Assessment
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700 transition"
                                    >
                                        Close
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssessmentViewer;