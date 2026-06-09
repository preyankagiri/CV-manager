import React, { useEffect, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCvsAsync } from "../cv/cvSlice";
import Filters from "../cv/Filters";
import CvTable from "./CvTable";
import CvModal from "../cv/CvModal";

const Loading = () => <div className="text-center mt-10 text-lg font-semibold">Loading CVs...</div>;

const CV = () => {
    const dispatch = useDispatch();
    const { cvs: reduxCvs } = useSelector((state) => state.cv);
    const loading = false;
    const { search, technology, status, level } = useSelector((state) => state.search);

    const [cvs, setCvs] = useState([
        { _id: "68a1f", name: "Ram Sharma", email: "ram.sharma@gmail.com", technology: ["React JS"], status: "Approved", level: "Junior" },
        { _id: "68a2c", name: "Sita Thapa", email: "sita.thapa@yahoo.com", technology: ["Node.js"], status: "first-interview", level: "Mid" },
        { _id: "68a3d", name: "Bikash Rai", email: "bikash.rai@outlook.com", technology: ["React JS"], status: "hired", level: "Senior" },
        { _id: "68a4e", name: "Anita Gurung", email: "anita.gurung@gmail.com", technology: ["Vue.js"], status: "blacklisted", level: "Junior" },
        { _id: "68a5f", name: "Sunil Adhikari", email: "sunil.adhikari@gmail.com", technology: ["Python"], status: "first-interview", level: "Mid" },
    ]);

    const [modalOpen, setModalOpen] = useState(false);
    const [selectedCv, setSelectedCv] = useState(null);
    const [viewMode, setViewMode] = useState(false);

    // useEffect(() => { if (Array.isArray(reduxCvs)) setCvs(reduxCvs); }, [reduxCvs]);
    // useEffect(() => { dispatch(fetchCvsAsync({ search, technology, status, level })); }, [dispatch, search, technology, status, level]);

    const openUpload = () => { setSelectedCv(null); setViewMode(false); setModalOpen(true); };
    const openEdit = (cv) => { setSelectedCv(cv); setViewMode(false); setModalOpen(true); };
    const openView = (cv) => { setSelectedCv(cv); setViewMode(true); setModalOpen(true); };

    const handleUpdate = useCallback((savedCv, deletedCvId) => {
        if (deletedCvId) {
            setCvs(prev => prev.filter(c => c._id !== deletedCvId));
            if (selectedCv?._id === deletedCvId) setSelectedCv(null);
            return;
        }
        if (!savedCv) return;
        setCvs(prev => {
            const exists = prev.some(c => c._id === savedCv._id);
            if (exists) return prev.map(c => c._id === savedCv._id ? savedCv : c);
            return [savedCv, ...prev];
        });
        setSelectedCv(current => current && current._id === savedCv._id ? savedCv : current);
    }, [selectedCv]);

    if (loading) return <Loading />;

    return (
        <div className="p-6 mt-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-700">CV Collection</h2>
                <button onClick={openUpload} className="bg-cyan-600 text-white px-4 py-2 rounded hover:bg-cyan-700">Upload CV</button>
            </div>
            <Filters />
            <CvTable cvs={cvs} onEdit={openEdit} onView={openView} />
            {modalOpen && (
                <CvModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    cv={selectedCv}
                    viewMode={viewMode}
                    onUpdate={handleUpdate}
                />
            )}
        </div>
    );
};

export default CV;