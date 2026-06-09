import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
    updateCvAsync,
    uploadCvAsync,
    deleteCvAsync,
    sendBackgroundCheckAsync
} from "../cv/cvSlice";

const CvModal = ({ isOpen, onClose, cv, viewMode, onUpdate }) => {
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        name: "", email: "", phone: "", technology: "", level: "",
        status: "", salaryExpectation: "", experience: "", references: "",
        notes: "", cvFile: null,
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [bgLoading, setBgLoading] = useState(false);
    const [bgMessage, setBgMessage] = useState("");

    // Initialize form
    useEffect(() => {
        if (cv) {
            setFormData({
                name: cv.name || "",
                email: cv.email || "",
                phone: cv.phone || "",
                technology: Array.isArray(cv.technology) ? cv.technology.join(", ") : cv.technology || "",
                level: cv.level || "",
                status: cv.status || "",
                salaryExpectation: cv.salaryExpectation ?? "",
                experience: cv.experience ?? "",
                references: Array.isArray(cv.references) ? cv.references.join(", ") : cv.references || "",
                notes: cv.notes || "",
                cvFile: null,
            });
        } else {
            setFormData({
                name: "", email: "", phone: "", technology: "", level: "",
                status: "", salaryExpectation: "", experience: "", references: "",
                notes: "", cvFile: null,
            });
        }
        setError(""); setSuccess(""); setBgMessage("");
    }, [cv]);

    const handleChange = (e) => {
        if (viewMode) return;
        const { name, value, files } = e.target;
        if (name === "cvFile") setFormData(prev => ({ ...prev, cvFile: files[0] }));
        else setFormData(prev => ({ ...prev, [name]: value }));
        setError("");
    };

    // Submit handler (Upload / Update)
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (viewMode) return onClose();

        if (!formData.name.trim()) return setError("Name is required");
        if (!formData.email.trim()) return setError("Email is required");
        if (!cv && !formData.cvFile) return setError("Please select a CV file");

        setLoading(true); setError(""); setSuccess("");

        try {
            let saved;
            if (cv && cv._id) {
                const updateData = {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    phone: formData.phone.trim(),
                    technology: formData.technology.trim(),
                    level: formData.level,
                    status: formData.status,
                    salaryExpectation: Number(formData.salaryExpectation) || 0,
                    experience: Number(formData.experience) || 0,
                    references: formData.references.trim(),
                    notes: formData.notes.trim(),
                };
                saved = await dispatch(updateCvAsync({ id: cv._id, formData: updateData })).unwrap();
                setSuccess("CV updated successfully!");
            } else {
                const data = new FormData();
                Object.entries(formData).forEach(([key, value]) => {
                    if (key === "cvFile") data.append(key, value);
                    else data.append(key, value.trim());
                });
                saved = await dispatch(uploadCvAsync(data)).unwrap();
                setSuccess("CV uploaded successfully!");
            }
            if (onUpdate) onUpdate(saved);
            onClose();
        } catch (err) {
            console.error(err);
            setError(cv ? `Update failed: ${err.message}` : `Upload failed: ${err.message}`);
        } finally { setLoading(false); }
    };

    // Delete CV
    const handleDelete = async () => {
        if (!cv?._id) return;
        if (!confirm("Are you sure you want to delete this CV?")) return;
        setLoading(true); setError("");
        try {
            await dispatch(deleteCvAsync(cv._id)).unwrap();
            if (onUpdate) onUpdate(null, cv._id);
            onClose();
        } catch (err) { setError(err?.message || "Failed to delete CV"); }
        finally { setLoading(false); }
    };

    // Background check
    const handleBackgroundCheck = async () => {
        if (!cv?._id) return;
        setBgLoading(true); setBgMessage("");
        try {
            const res = await dispatch(sendBackgroundCheckAsync(cv._id)).unwrap();
            setBgMessage(` ${res.message}`);
        } catch (err) {
            setBgMessage(` Failed: ${err.message || "Server error"}`);
        } finally { setBgLoading(false); }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-white rounded-lg w-2/3 max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-2 right-2 text-xl font-bold hover:text-gray-600">&times;</button>
                <h2 className="text-xl font-bold mb-4">{viewMode ? "View CV" : cv ? "Edit CV" : "Upload CV"}</h2>

                {error && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded"><strong>Error:</strong> {error}</div>}
                {success && <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded"><strong>Success:</strong> {success}</div>}
                {bgMessage && <div className="mb-4 p-3 bg-blue-100 border border-blue-400 text-blue-700 rounded">{bgMessage}</div>}

                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4" noValidate>
                    <input disabled={viewMode} name="name" value={formData.name} onChange={handleChange} placeholder="Name *" className="border p-2 rounded col-span-2 disabled:bg-gray-100" />
                    <input disabled={viewMode} name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Email *" className="border p-2 rounded disabled:bg-gray-100" />
                    <input disabled={viewMode} name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" className="border p-2 rounded disabled:bg-gray-100" />
                    <input disabled={viewMode} name="technology" value={formData.technology} onChange={handleChange} placeholder="Technology (comma separated)" className="border p-2 rounded disabled:bg-gray-100" />
                    <select disabled={viewMode} name="level" value={formData.level} onChange={handleChange} className="border p-2 rounded disabled:bg-gray-100">
                        <option value="">Select Level</option>
                        <option value="Intern">Intern</option>
                        <option value="Junior">Junior</option>
                        <option value="Mid">Mid</option>
                        <option value="Senior">Senior</option>
                        <option value="Lead">Lead</option>
                    </select>
                    <select disabled={viewMode} name="status" value={formData.status} onChange={handleChange} className="border p-2 rounded disabled:bg-gray-100">
                        <option value="">Select Status</option>
                        <option value="hired">Hired</option>
                        <option value="blacklisted">Blacklisted</option>
                        <option value="Approved">Approved</option>
                        <option value="first-interview">First Interview</option>
                    </select>
                    <input disabled={viewMode} name="salaryExpectation" type="number" value={formData.salaryExpectation} onChange={handleChange} placeholder="Salary Expectation" className="border p-2 rounded disabled:bg-gray-100" />
                    <input disabled={viewMode} name="experience" type="number" value={formData.experience} onChange={handleChange} placeholder="Experience (years)" className="border p-2 rounded disabled:bg-gray-100" />
                    <input disabled={viewMode} name="references" value={formData.references} onChange={handleChange} placeholder="References (comma separated emails)" className="border p-2 rounded col-span-2 disabled:bg-gray-100" />
                    <textarea disabled={viewMode} name="notes" value={formData.notes} onChange={handleChange} placeholder="Notes" className="border p-2 rounded col-span-2 disabled:bg-gray-100 min-h-[80px]" />

                    {!viewMode && !cv && (
                        <div className="col-span-2">
                            <label className={`${formData.cvFile ? 'bg-green-500' : 'bg-cyan-500'} text-white font-semibold rounded py-3 px-4 cursor-pointer inline-block hover:opacity-90 transition-colors`}>
                                {formData.cvFile ? `✓ ${formData.cvFile.name}` : "Choose CV File *"}
                                <input type="file" name="cvFile" onChange={handleChange} className="hidden" accept=".pdf,.doc,.docx" />
                            </label>
                            {!formData.cvFile && <p className="text-sm text-gray-600 mt-2">* Please select a PDF, DOC, or DOCX file</p>}
                        </div>
                    )}

                    <button type="submit" className="bg-cyan-600 text-white px-4 py-2 rounded col-span-2 mt-2 hover:bg-cyan-700 disabled:bg-gray-400 disabled:cursor-not-allowed" disabled={loading}>
                        {viewMode ? "Close" : loading ? "Submitting..." : cv ? "Save changes" : "Upload CV"}
                    </button>

                    {cv && !viewMode && (
                        <button type="button" onClick={handleDelete} className="bg-red-600 text-white px-4 py-2 rounded col-span-2 mt-2 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed" disabled={loading}>
                            Delete CV
                        </button>
                    )}

                    {viewMode && cv?.references?.length > 0 && (
                        <div className="col-span-2 mt-4">
                            <button
                                onClick={handleBackgroundCheck}
                                disabled={bgLoading}
                                className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700"
                            >
                                {bgLoading ? "Sending..." : "Send Background Check Emails"}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default CvModal;
