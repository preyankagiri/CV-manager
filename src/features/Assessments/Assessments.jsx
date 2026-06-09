import React, { useState, useEffect } from "react";
import AssessmentUploader from './Assessmentuploader'
import AssessmentViewer from "./AssessmentViewer";
import { useSelector, useDispatch } from "react-redux";
import { fetchAssessmentsAsync, fetchEligibleCvsAsync } from "../Assessments/AssessmentSlice";
import { AiOutlineUpload, AiOutlineEye } from "react-icons/ai";

const Assessments = () => {
    const [activeTab, setActiveTab] = useState("upload");
    const [viewCvId, setViewCvId] = useState(null);
    const [viewCandidateName, setViewCandidateName] = useState("");
    const { selectedCv } = useSelector((state) => state.cv);
    const { eligibleCvs } = useSelector((state) => state.assessment);
    const dispatch = useDispatch();

    // Fetch eligible CVs on mount
    useEffect(() => {
        dispatch(fetchEligibleCvsAsync());
    }, [dispatch]);

    // Initialize view CV from selectedCv if available
    useEffect(() => {
        if (selectedCv?._id && !viewCvId) {
            console.log("🎯 Setting initial view CV from selectedCv:", selectedCv.name);
            setViewCvId(selectedCv._id);
            setViewCandidateName(selectedCv.name);
        }
    }, [selectedCv, viewCvId]);

    // Refetch assessments when switching to view tab
    useEffect(() => {
        if (activeTab === "view" && viewCvId) {
            console.log("📊 Fetching assessments for CV:", viewCvId, viewCandidateName);
            dispatch(fetchAssessmentsAsync(viewCvId));
        }
    }, [activeTab, viewCvId, dispatch]);

    // Function to switch to view tab after upload with specific CV
    const handleUploadSuccess = (uploadedCvId) => {
        console.log("✅ Upload success callback triggered for CV ID:", uploadedCvId);
        console.log("📋 Current eligibleCvs:", eligibleCvs);

        // Find the CV name from eligibleCvs
        const cv = eligibleCvs.find(cv => cv._id === uploadedCvId);

        console.log("🔍 Found CV:", cv);

        if (cv) {
            setViewCvId(uploadedCvId);
            setViewCandidateName(cv.name);
            console.log("📝 Set view CV to:", cv.name, uploadedCvId);
        } else {
            // Fallback: still set the ID even if we can't find the name
            console.warn("⚠️ CV not found in eligibleCvs, setting ID anyway");
            setViewCvId(uploadedCvId);
            setViewCandidateName("Selected Candidate");
        }

        // Switch to view tab first
        setActiveTab("view");

        // Force refetch after a delay
        setTimeout(() => {
            console.log("🔄 Force refetching assessments for:", uploadedCvId);
            dispatch(fetchAssessmentsAsync(uploadedCvId));
        }, 300);
    };

    console.log("🖼️ Render - activeTab:", activeTab, "viewCvId:", viewCvId, "viewCandidateName:", viewCandidateName);

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Assessment Management</h1>
                <p className="text-gray-600 mt-2">
                    Upload and manage candidate assessments and evaluations
                </p>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 border-b">
                <button
                    onClick={() => setActiveTab("upload")}
                    className={`flex items-center gap-2 px-6 py-3 font-medium transition ${activeTab === "upload"
                        ? "border-b-2 border-cyan-600 text-cyan-600"
                        : "text-gray-600 hover:text-cyan-600"
                        }`}
                >
                    <AiOutlineUpload size={20} />
                    Upload Assessment
                </button>
                <button
                    onClick={() => setActiveTab("view")}
                    className={`flex items-center gap-2 px-6 py-3 font-medium transition ${activeTab === "view"
                        ? "border-b-2 border-cyan-600 text-cyan-600"
                        : "text-gray-600 hover:text-cyan-600"
                        }`}
                >
                    <AiOutlineEye size={20} />
                    View Assessments {viewCandidateName && `(${viewCandidateName})`}
                </button>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-lg shadow">
                {activeTab === "upload" && (
                    <AssessmentUploader onUploadSuccess={handleUploadSuccess} />
                )}
                {activeTab === "view" && (
                    <div>
                        {viewCvId && viewCandidateName ? (
                            <AssessmentViewer
                                key={viewCvId} // Force remount when CV changes
                                cvId={viewCvId}
                                candidateName={viewCandidateName}
                            />
                        ) : (
                            <div className="p-6 text-center text-gray-500">
                                <p className="text-lg mb-2">No candidate selected</p>
                                <p className="text-sm">
                                    Please select a candidate from the CV Collection page first,
                                    or use the Upload Assessment tab to add a new assessment.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Assessments;