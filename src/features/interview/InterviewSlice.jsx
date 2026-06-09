// src/features/InterviewSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

// Fetch all interviews
export const fetchInterviewsAsync = createAsyncThunk(
    "interview/fetchInterviews",
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get("/interview");
            return res.data.interviews;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

// Schedule interview
export const scheduleInterviewAsync = createAsyncThunk(
    "interview/scheduleInterview",
    async (data, { rejectWithValue }) => {
        try {
            const res = await api.post("/interview", data);
            return res.data.interview;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

// Update interview
export const updateInterviewAsync = createAsyncThunk(
    "interview/updateInterview",
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const res = await api.put(`/interview/${id}`, data);
            return res.data.interview;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

// Delete interview
export const deleteInterviewAsync = createAsyncThunk(
    "interview/deleteInterview",
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/interview/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const interviewSlice = createSlice({
    name: "interview",
    initialState: {
        interviews: [],
        loading: false,
        error: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch interviews
            .addCase(fetchInterviewsAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchInterviewsAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.interviews = action.payload;
            })
            .addCase(fetchInterviewsAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // Schedule interview
            .addCase(scheduleInterviewAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.interviews.unshift(action.payload);
            })

            // Update interview
            .addCase(updateInterviewAsync.fulfilled, (state, action) => {
                state.loading = false;
                const index = state.interviews.findIndex(
                    (i) => i._id === action.payload._id
                );
                if (index !== -1) {
                    state.interviews[index] = action.payload;
                }
            })

            // Delete interview
            .addCase(deleteInterviewAsync.fulfilled, (state, action) => {
                state.interviews = state.interviews.filter(
                    (i) => i._id !== action.payload
                );
            });
    },
});

export const { clearError } = interviewSlice.actions;
export default interviewSlice.reducer;
