import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { saveAssessmentAsync } from "../Assessments/AssessmentSlice";

const AssessmentModal = ({ cv, onClose, existingAssessment, onSaved }) => {
    const dispatch = useDispatch();
    const [form, setForm] = useState({
        behavioralScore: 0,
        technicalScore: 0,
        communicationScore: 0,
        softSkillsScore: 0,
        problemSolvingScore: 0,
        behavioralNotes: "",
        technicalNotes: "",
        communicationNotes: "",
        softSkillsNotes: "",
        problemSolvingNotes: "",
        overallFeedback: "",
        recommendation: "",
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (existingAssessment) setForm(existingAssessment);
    }, [existingAssessment]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const result = await dispatch(saveAssessmentAsync({ cvId: cv._id, ...form })).unwrap();
            onSaved(result);
            onClose();
            alert("Assessment saved successfully");
        } catch (err) {
            console.error(err);
            alert("Failed to save assessment");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
            <div className="bg-white rounded p-4 w-2/3 max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-bold mb-4">Assessment for {cv.name}</h2>
                <div className="grid grid-cols-2 gap-2">
                    {["behavioralScore", "technicalScore", "communicationScore", "softSkillsScore", "problemSolvingScore"].map(score => (
                        <input
                            key={score}
                            type="number"
                            name={score}
                            value={form[score]}
                            placeholder={score}
                            onChange={handleChange}
                            className="border p-2 rounded"
                        />
                    ))}
                    {["behavioralNotes", "technicalNotes", "communicationNotes", "softSkillsNotes", "problemSolvingNotes", "overallFeedback", "recommendation"].map(note => (
                        <textarea
                            key={note}
                            name={note}
                            value={form[note]}
                            placeholder={note}
                            onChange={handleChange}
                            className="border p-2 rounded col-span-2"
                        />
                    ))}
                </div>
                <button onClick={handleSubmit} className="bg-cyan-600 text-white px-4 py-2 rounded mt-2">
                    {loading ? "Saving..." : "Save Assessment"}
                </button>
                <button onClick={onClose} className="ml-2 bg-gray-400 px-4 py-2 rounded mt-2">Close</button>
            </div>
        </div>
    );
};

export default AssessmentModal;
