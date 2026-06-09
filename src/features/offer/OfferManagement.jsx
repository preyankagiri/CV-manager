// src/pages/OfferManagement.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    createOfferAsync,
    fetchOffersAsync,
    deleteOfferAsync,
} from '../offer/OfferSlice';

const OfferManagement = () => {
    const dispatch = useDispatch();
    const { offers, loading, error } = useSelector((state) => state.offer);
    const { cvs } = useSelector((state) => state.cvs); // fetch all CVs from cv slice

    const [form, setForm] = useState({
        candidateId: "",
        jobTitle: "",
        position: "",
        salary: "",
        startDate: "",
        workingDays: "",
        workingTime: "",
        benefits: "",
    });

    useEffect(() => {
        dispatch(fetchOffersAsync());
    }, [dispatch]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!["Junior", "Mid", "Senior"].includes(form.position)) {
            return alert("Position must be Junior, Mid, or Senior");
        }

        try {
            await dispatch(
                createOfferAsync({
                    ...form,
                    salary: Number(form.salary),
                })
            ).unwrap();

            alert("Offer letter sent successfully");
            setForm({
                candidateId: "",
                jobTitle: "",
                position: "",
                salary: "",
                startDate: "",
                workingDays: "",
                workingTime: "",
                benefits: "",
            });
        } catch (err) {
            alert(err);
        }
    };

    const handleDelete = (id) => {
        if (confirm("Delete this offer?")) {
            dispatch(deleteOfferAsync(id));
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold mb-6">Offer Management</h1>

            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                    {error}
                </div>
            )}

            {/* CREATE OFFER */}
            <form
                onSubmit={handleSubmit}
                className="bg-white p-6 rounded shadow mb-10 space-y-4"
            >
                <h2 className="text-xl font-semibold">Create Offer</h2>

                {/* Candidate Selection */}
                <select
                    name="candidateId"
                    value={form.candidateId}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                >
                    <option value="">Select Candidate</option>
                    {cvs
                        .filter((cv) => cv.status === "hired") // only hired candidates
                        .map((cv) => (
                            <option key={cv._id} value={cv._id}>
                                {cv.name} ({cv.email})
                            </option>
                        ))}
                </select>

                {/* Job Title */}
                <input
                    name="jobTitle"
                    placeholder="Job Title"
                    value={form.jobTitle}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                {/* Position Level */}
                <select
                    name="position"
                    value={form.position}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                >
                    <option value="">Select Position Level</option>
                    <option value="Junior">Junior</option>
                    <option value="Mid">Mid</option>
                    <option value="Senior">Senior</option>
                </select>

                {/* Salary */}
                <input
                    name="salary"
                    type="number"
                    placeholder="Annual Salary"
                    value={form.salary}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                {/* Start Date */}
                <input
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                {/* Working Days */}
                <input
                    name="workingDays"
                    placeholder="Working Days (Mon–Fri)"
                    value={form.workingDays}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                {/* Working Hours */}
                <input
                    name="workingTime"
                    placeholder="Working Time (e.g., 10AM–4PM)"
                    value={form.workingTime}
                    onChange={handleChange}
                    required
                    className="w-full border p-2 rounded"
                />

                {/* Benefits */}
                <textarea
                    name="benefits"
                    placeholder="Benefits"
                    value={form.benefits}
                    onChange={handleChange}
                    className="w-full border p-2 rounded"
                />

                <button
                    disabled={loading}
                    className="bg-cyan-600 text-white px-6 py-2 rounded"
                >
                    {loading ? "Sending..." : "Send Offer"}
                </button>
            </form>

            {/* OFFERS LIST */}
            <div className="space-y-4">
                {offers.map((offer) => (
                    <div key={offer._id} className="border p-4 rounded bg-white">
                        <h3 className="font-semibold">{offer.candidateId.name}</h3>
                        <p>{offer.jobTitle}</p>
                        <p>Salary: ${offer.salary}</p>
                        <p>Status: {offer.status}</p>

                        <div
                            className="border mt-4 p-3 text-sm"
                            dangerouslySetInnerHTML={{ __html: offer.offerLetterContent }}
                        />

                        <button
                            onClick={() => handleDelete(offer._id)}
                            className="mt-3 text-red-600"
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OfferManagement;
