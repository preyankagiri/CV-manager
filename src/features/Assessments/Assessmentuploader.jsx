import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchEligibleCvsAsync, uploadAssessmentAsync } from "../Assessments/AssessmentSlice";
import { AiOutlineUpload, AiOutlineClose } from "react-icons/ai";

const AssessmentUploader = ({ onUploadSuccess }) => {
    const dispatch = useDispatch();
    const { eligibleCvs, loading, error } = useSelector((state) => state.assessment);
    const [selectedCv, setSelectedCv] = useState("");
    const [interviewType, setInterviewType] = useState("first-interview");
    const [testFile, setTestFile] = useState(null);
    const [testName, setTestName] = useState("");
    const [testRemarks, setTestRemarks] = useState("");

    const [scores, setScores] = useState({
        behavioralScore: 0,
        technicalScore: 0,
        softSkillsScore: 0,
        communicationScore: 0,
        problemSolvingScore: 0,
    });

    const [notes, setNotes] = useState({
        behavioralNotes: "",
        technicalNotes: "",
        softSkillsNotes: "",
        communicationNotes: "",
        problemSolvingNotes: "",
    });

    const [overallFeedback, setOverallFeedback] = useState("");
    const [recommendation, setRecommendation] = useState("neutral");
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        dispatch(fetchEligibleCvsAsync());
    }, [dispatch]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setTestFile(file);
            if (!testName) {
                setTestName(file.name);
            }
        }
    };

    const handleScoreChange = (field, value) => {
        const numValue = Math.min(Math.max(Number(value), 0), 10);
        setScores({ ...scores, [field]: numValue });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCv) {
            alert("Please select a candidate");
            return;
        }

        if (!overallFeedback.trim()) {
            alert("Please provide overall feedback");
            return;
        }

        setUploading(true);

        const formData = new FormData();

        formData.append("cvId", selectedCv);
        formData.append("interviewType", interviewType);
        formData.append("overallFeedback", overallFeedback.trim());
        formData.append("recommendation", recommendation);

        formData.append("behavioralScore", String(scores.behavioralScore * 10));
        formData.append("technicalScore", String(scores.technicalScore * 10));
        formData.append("softSkillsScore", String(scores.softSkillsScore * 10));
        formData.append("communicationScore", String(scores.communicationScore * 10));
        formData.append("problemSolvingScore", String(scores.problemSolvingScore * 10));

        formData.append("behavioralNotes", notes.behavioralNotes || "");
        formData.append("technicalNotes", notes.technicalNotes || "");
        formData.append("softSkillsNotes", notes.softSkillsNotes || "");
        formData.append("communicationNotes", notes.communicationNotes || "");
        formData.append("problemSolvingNotes", notes.problemSolvingNotes || "");

        if (testFile) {
            formData.append("testFile", testFile);
            formData.append("testName", testName || testFile.name);
            formData.append("testRemarks", testRemarks || "");
        }

        console.log("====== FORM DATA BEING SENT ======");
        console.log("Selected CV ID:", selectedCv);
        console.log("Interview Type:", interviewType);
        console.log("Overall Feedback length:", overallFeedback.length);
        console.log("Recommendation:", recommendation);
        console.log("Scores (0-10 scale):", scores);
        console.log("Scores (0-100 scale):", {
            behavioralScore: scores.behavioralScore * 10,
            technicalScore: scores.technicalScore * 10,
            softSkillsScore: scores.softSkillsScore * 10,
            communicationScore: scores.communicationScore * 10,
            problemSolvingScore: scores.problemSolvingScore * 10,
        });
        console.log("Notes:", notes);
        console.log("Test File:", testFile ? testFile.name : "None");
        console.log("--- FormData Contents ---");
        for (let pair of formData.entries()) {
            console.log(pair[0] + ': ' + (pair[1] instanceof File ? `[File: ${pair[1].name}, ${pair[1].size} bytes]` : pair[1]));
        }
        console.log("====== END FORM DATA ======");

        try {
            const result = await dispatch(uploadAssessmentAsync(formData)).unwrap();
            console.log("✅ Upload successful:", result);

            const cvIdToView = selectedCv; // Store before reset

            alert("Assessment uploaded successfully! Switching to view...");
            resetForm();

            // Call the callback with the CV ID that was just uploaded
            if (onUploadSuccess) {
                console.log("🔔 Calling onUploadSuccess with CV ID:", cvIdToView);
                onUploadSuccess(cvIdToView);
            }
        } catch (err) {
            console.error("❌ Upload error details:", err);

            let errorMessage = "Unknown server error";
            if (typeof err === 'string') {
                errorMessage = err;
            } else if (err?.message) {
                errorMessage = err.message;
            } else if (err?.details?.message) {
                errorMessage = err.details.message;
            } else if (err?.error) {
                errorMessage = err.error;
            }

            alert(`Failed to upload assessment: ${errorMessage}\n\nPlease check:\n- All required fields are filled\n- Backend server is running\n\nCheck console for details.`);
        } finally {
            setUploading(false);
        }
    };

    const resetForm = () => {
        setSelectedCv("");
        setInterviewType("first-interview");
        setTestFile(null);
        setTestName("");
        setTestRemarks("");
        setScores({
            behavioralScore: 0,
            technicalScore: 0,
            softSkillsScore: 0,
            communicationScore: 0,
            problemSolvingScore: 0,
        });
        setNotes({
            behavioralNotes: "",
            technicalNotes: "",
            softSkillsNotes: "",
            communicationNotes: "",
            problemSolvingNotes: "",
        });
        setOverallFeedback("");
        setRecommendation("neutral");
    };

    const removeFile = () => {
        setTestFile(null);
        setTestName("");
    };

    const getErrorMessage = () => {
        if (!error) return null;
        if (typeof error === 'string') return error;
        if (error.message) return error.message;
        if (error.error) return error.error;
        return JSON.stringify(error);
    };

    if (loading && eligibleCvs.length === 0) {
        return <div className="p-6">Loading candidates...</div>;
    }

    return (
        <div className="p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-cyan-700">Upload Assessment</h2>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {getErrorMessage()}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Candidate Selection */}
                <div>
                    <label className="block text-sm font-medium mb-2">Select Candidate *</label>
                    <select
                        value={selectedCv}
                        onChange={(e) => setSelectedCv(e.target.value)}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        required
                    >
                        <option value="">-- Select a candidate --</option>
                        {eligibleCvs.map((cv) => (
                            <option key={cv._id} value={cv._id}>
                                {cv.name} ({cv.email}) - Status: {cv.status}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Interview Type */}
                <div>
                    <label className="block text-sm font-medium mb-2">Interview Type *</label>
                    <select
                        value={interviewType}
                        onChange={(e) => setInterviewType(e.target.value)}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        required
                    >
                        <option value="first-interview">First Interview</option>
                        <option value="second-interview">Second Interview</option>
                        <option value="third-interview">Third Interview</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Note: "Final Interview" removed - model only supports first/second/third</p>
                </div>

                {/* Scores Section */}
                <div className="border-t pt-4">
                    <h3 className="text-lg font-semibold mb-3">Assessment Scores (0-10)</h3>
                    <p className="text-sm text-gray-600 mb-3">Enter scores from 0-10 (will be converted to 0-100 for backend)</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(scores).map(([key, value]) => (
                            <div key={key}>
                                <label className="block text-sm font-medium mb-1 capitalize">
                                    {key.replace("Score", "").replace(/([A-Z])/g, " $1")}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="10"
                                    step="0.5"
                                    value={value}
                                    onChange={(e) => handleScoreChange(key, e.target.value)}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                />
                                <span className="text-xs text-gray-500">= {value * 10}/100</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Notes Section */}
                <div className="border-t pt-4">
                    <h3 className="text-lg font-semibold mb-3">Detailed Notes</h3>
                    <div className="space-y-3">
                        {Object.entries(notes).map(([key, value]) => (
                            <div key={key}>
                                <label className="block text-sm font-medium mb-1 capitalize">
                                    {key.replace("Notes", "").replace(/([A-Z])/g, " $1")} Notes
                                </label>
                                <textarea
                                    value={value}
                                    onChange={(e) => setNotes({ ...notes, [key]: e.target.value })}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    rows="2"
                                    placeholder={`Enter ${key.replace("Notes", "").toLowerCase()} notes...`}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Test Upload Section */}
                <div className="border-t pt-4">
                    <h3 className="text-lg font-semibold mb-3">Test File Upload (Optional)</h3>

                    {!testFile ? (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-cyan-500 transition">
                            <label className="cursor-pointer">
                                <AiOutlineUpload className="mx-auto text-4xl text-gray-400 mb-2" />
                                <span className="text-sm text-gray-600">
                                    Click to upload test file (PDF, DOC, DOCX, Images, TXT)
                                </span>
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
                                />
                            </label>
                        </div>
                    ) : (
                        <div className="bg-gray-50 border rounded p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">{testFile.name}</span>
                                <button
                                    type="button"
                                    onClick={removeFile}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    <AiOutlineClose size={20} />
                                </button>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                {(testFile.size / 1024 / 1024).toFixed(2)} MB
                            </div>
                        </div>
                    )}

                    {testFile && (
                        <>
                            <div className="mt-3">
                                <label className="block text-sm font-medium mb-1">Test Name</label>
                                <input
                                    type="text"
                                    value={testName}
                                    onChange={(e) => setTestName(e.target.value)}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    placeholder="Enter test name"
                                />
                            </div>
                            <div className="mt-3">
                                <label className="block text-sm font-medium mb-1">Test Remarks</label>
                                <textarea
                                    value={testRemarks}
                                    onChange={(e) => setTestRemarks(e.target.value)}
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                    rows="2"
                                    placeholder="Enter remarks about the test..."
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* Overall Feedback */}
                <div>
                    <label className="block text-sm font-medium mb-2">Overall Feedback *</label>
                    <textarea
                        value={overallFeedback}
                        onChange={(e) => setOverallFeedback(e.target.value)}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        rows="4"
                        placeholder="Provide overall feedback about the candidate..."
                        required
                    />
                </div>

                {/* Recommendation */}
                <div>
                    <label className="block text-sm font-medium mb-2">Recommendation *</label>
                    <select
                        value={recommendation}
                        onChange={(e) => setRecommendation(e.target.value)}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        required
                    >
                        <option value="strongly-recommend">Strongly Recommend</option>
                        <option value="recommend">Recommend</option>
                        <option value="neutral">Neutral</option>
                        <option value="not-recommend">Not Recommend</option>
                        <option value="reject">Reject</option>
                    </select>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={uploading}
                        className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
                    >
                        {uploading ? "Uploading..." : "Submit Assessment"}
                    </button>
                    <button
                        type="button"
                        onClick={resetForm}
                        className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                        Reset
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AssessmentUploader;