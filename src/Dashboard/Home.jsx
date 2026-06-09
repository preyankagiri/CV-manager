import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchCvsAsync } from "../features/cv/cvSlice";
import Filters from "../features/cv/Filters";
import CvTable from "../features/cv/CvTable";
import CvModal from "../features/cv/CvModal";

const Loading = () => <div className="text-center mt-10 text-lg font-semibold">Loading CVs...</div>;

function Home() {
    const dispatch = useDispatch();
    const { name } = useSelector((state) => state.user);
    const { cvs: reduxCvs, loading } = useSelector((state) => state.cv);
    const { search, technology, status, level } = useSelector((state) => state.search);

    const [cvs, setCvs] = useState([]); // local state for table
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedCv, setSelectedCv] = useState(null);
    const [viewMode, setViewMode] = useState(false);

    // Sync redux CVs to local state on fetch
    useEffect(() => {
        if (Array.isArray(reduxCvs)) setCvs(reduxCvs);
    }, [reduxCvs]);

    useEffect(() => {
        dispatch(fetchCvsAsync({ search, technology, status, level }));
    }, [dispatch, search, technology, status, level]);
    console.log("fetchcv:", cvs);          // simple label + variable
    console.log({ fetchcv: cvs });

    const handleView = (cv) => {
        setSelectedCv(cv);
        setViewMode(true);
        setModalOpen(true);
    };

    const handleEdit = (cv) => {
        setSelectedCv(cv);
        setViewMode(false);
        setModalOpen(true);
    };

    if (loading) return <Loading />;

    return (
        <div className="p-6 mt-20">
            <h1 className="text-2xl font-bold mb-5">
                Welcome, <strong className="text-cyan-600 font-semibold">{name}</strong>
            </h1>

            <Filters />

            <CvTable cvs={cvs} onView={handleView} onEdit={handleEdit} />

            {modalOpen && (
                <CvModal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    cv={selectedCv}
                    viewMode={viewMode}
                    onUpdate={(updatedCv) => {
                        // Update local state immediately
                        setCvs((prev) => prev.map((c) => (c._id === updatedCv?._id ? updatedCv : c)));
                    }}
                />
            )}
        </div>
    );
}

export default Home;
