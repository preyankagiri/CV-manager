import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";

const API_BASE = import.meta.env.VITE_BASE_URL;

// Fetch CVs
export const fetchCvsAsync = createAsyncThunk(
    "cv/fetchCvs",
    async ({ search, technology, status, level }, { rejectWithValue }) => {
        try {
            const queryParams = new URLSearchParams();
            if (search) queryParams.append("search", search);
            if (technology) queryParams.append("technology", technology);
            if (status) queryParams.append("status", status);
            if (level) queryParams.append("level", level);

            const res = await api.get(`/cv?${queryParams.toString()}`);

            if (Array.isArray(res.data.cvs)) return res.data.cvs;
            return [];
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Upload CV
export const uploadCvAsync = createAsyncThunk(
    "cv/uploadCv",
    async (formData, { rejectWithValue }) => {
        try {
            const res = await api.post(`/cv/upload`, formData);
            if (res.data && res.data.cv) return res.data.cv;
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Update CV
export const updateCvAsync = createAsyncThunk(
    "cv/updateCv",
    async ({ id, formData }, { rejectWithValue }) => {
        try {
            const res = await api.put(`/cv/${id}`, formData);
            if (res.data && res.data.cv) return res.data.cv;
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);

// Delete CV
export const deleteCvAsync = createAsyncThunk(
    "cv/deleteCv",
    async (id, { rejectWithValue }) => {
        try {
            const token = localStorage.getItem("token");
            await api.delete(`/cv/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);


// Send Background Check Emails
export const sendBackgroundCheckAsync = createAsyncThunk(
    "cv/sendBackgroundCheck",
    async (id, { rejectWithValue }) => {
        try {
            const res = await api.post(`/cv/${id}/background-check`);
            return { id, message: res.data.message, count: res.data.count };
        } catch (err) {
            return rejectWithValue(err.response?.data || err.message);
        }
    }
);


const cvSlice = createSlice({
    name: "cv",
    initialState: {
        cvs: [],
        loading: false,
        error: null,
        selectedCv: null, // <-- add this
    },
    reducers: {
        selectCv: (state, action) => {
            state.selectedCv = action.payload; // <-- store selected CV
        },
    },
    extraReducers: (builder) => {
        builder
            // fetch
            .addCase(fetchCvsAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCvsAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.cvs = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(fetchCvsAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to fetch CVs";
            })
            // upload
            .addCase(uploadCvAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(uploadCvAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.cvs = [action.payload, ...(state.cvs || [])];
            })
            .addCase(uploadCvAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to upload CV";
            })
            // update
            .addCase(updateCvAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateCvAsync.fulfilled, (state, action) => {
                state.loading = false;
                const updated = action.payload;
                const idx = state.cvs.findIndex((c) => c._id === updated._id);
                if (idx !== -1) state.cvs[idx] = updated;
            })
            .addCase(updateCvAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to update CV";
            })
            // delete
            .addCase(deleteCvAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteCvAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.cvs = state.cvs.filter((c) => c._id !== action.payload);
            })
            .addCase(deleteCvAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to delete CV";
            });
    },
});

// Export the new reducer action
export const { selectCv } = cvSlice.actions;

export default cvSlice.reducer;
