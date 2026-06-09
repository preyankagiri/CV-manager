// src/features/assessmentSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

const API_BASE = import.meta.env.VITE_BASE_URL;

// Fetch all eligible CVs for assessment
export const fetchEligibleCvsAsync = createAsyncThunk(
    "assessment/fetchEligibleCvs",
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get(`/assessment/eligible-cvs`);
            return res.data.cvs;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Fetch all assessments for a CV
export const fetchAssessmentsAsync = createAsyncThunk(
    "assessment/fetchAssessments",
    async (cvId, { rejectWithValue }) => {
        try {
            const res = await api.get(`/assessment/cv/${cvId}`)
            return res.data.assessments;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Fetch single assessment by ID
export const fetchSingleAssessmentAsync = createAsyncThunk(
    "assessment/fetchSingleAssessment",
    async (id, { rejectWithValue }) => {
        try {

            const res = await api.get(`assessment/${id}`);
            return res.data.assessment;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Upload or update assessment with test file
export const uploadAssessmentAsync = createAsyncThunk(
    "assessment/uploadAssessment",
    async (formData, { rejectWithValue }) => {
        try {


            console.log("🔵 Sending request to:", `${API_BASE}/assessment`);
            console.log("🔵 Token exists:", !!token);

            const res = await api.post(`/assessment`, formData);
            console.log("✅ Backend response:", res.data);
            return res.data.assessment;
        } catch (err) {
            console.error("❌ Upload error in slice:", {
                message: err.message,
                response: err.response,
                responseData: err.response?.data,
                status: err.response?.status,
                statusText: err.response?.statusText,
            });

            // Return detailed error information
            const errorMessage = err.response?.data?.message
                || err.response?.data?.error
                || err.message
                || "Unknown server error";

            return rejectWithValue({
                message: errorMessage,
                status: err.response?.status,
                details: err.response?.data
            });
        }
    }
);

// Delete assessment
export const deleteAssessmentAsync = createAsyncThunk(
    "assessment/deleteAssessment",
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/assessment/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

const assessmentSlice = createSlice({
    name: "assessment",
    initialState: {
        eligibleCvs: [],
        assessments: [],
        currentAssessment: null,
        loading: false,
        error: null,
        uploadProgress: 0,
    },
    reducers: {
        clearCurrentAssessment: (state) => {
            state.currentAssessment = null;
        },
        setUploadProgress: (state, action) => {
            state.uploadProgress = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch eligible CVs
            .addCase(fetchEligibleCvsAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEligibleCvsAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.eligibleCvs = action.payload;
            })
            .addCase(fetchEligibleCvsAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to fetch eligible CVs";
            })
            // Fetch assessments
            .addCase(fetchAssessmentsAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAssessmentsAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.assessments = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchAssessmentsAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to fetch assessments";
            })
            // Fetch single assessment
            .addCase(fetchSingleAssessmentAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSingleAssessmentAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.currentAssessment = action.payload;
            })
            .addCase(fetchSingleAssessmentAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to fetch assessment";
            })
            // Upload assessment
            .addCase(uploadAssessmentAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(uploadAssessmentAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.uploadProgress = 0;
                const existingIndex = state.assessments.findIndex(
                    (a) => a._id === action.payload._id
                );
                if (existingIndex !== -1) {
                    state.assessments[existingIndex] = action.payload;
                } else {
                    state.assessments.unshift(action.payload);
                }
            })
            .addCase(uploadAssessmentAsync.rejected, (state, action) => {
                state.loading = false;
                state.uploadProgress = 0;
                // Store the full error object with details
                state.error = action.payload?.message || action.payload || "Failed to upload assessment";
                console.error("Redux state error set to:", state.error);
            })
            // Delete assessment
            .addCase(deleteAssessmentAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteAssessmentAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.assessments = state.assessments.filter(
                    (a) => a._id !== action.payload
                );
            })
            .addCase(deleteAssessmentAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to delete assessment";
            });
    },
});

export const { clearCurrentAssessment, setUploadProgress, clearError } = assessmentSlice.actions;
export default assessmentSlice.reducer;