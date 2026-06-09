import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../api/api";
const API_BASE = import.meta.env.VITE_BASE_URL;

/* ================= CREATE OFFER ================= */
export const createOfferAsync = createAsyncThunk(
    "offer/create",
    async (data, { rejectWithValue }) => {
        try {
            const res = await api.post(`/offer`); // BUG 1: Missing `data` argument — offer data never sent to backend
            return res.data.offer;
        } catch (err) {
            console.error("🔥 Create offer error:", err.response?.data || err.message);
            return rejectWithValue(
                err.response?.data?.message || "Failed to create offer"
            );
        }
    }
);

/* ================= FETCH OFFERS ================= */
export const fetchOffersAsync = createAsyncThunk(
    "offer/fetch",
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get(`/offer`);
            return res.data.offers;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message || "Failed to fetch offers"
            );
        }
    }
);

/* ================= DELETE OFFER ================= */
export const deleteOfferAsync = createAsyncThunk(
    "offer/delete",
    async (id, { rejectWithValue }) => {
        try {
            await api.delete(`/offer/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(
                err.response?.data?.message || "Failed to delete offer"
            );
        }
    }
);

/* ================= SLICE ================= */
const offerSlice = createSlice({
    name: "offer",
    initialState: {
        offers: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            /* CREATE */
            .addCase(createOfferAsync.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createOfferAsync.fulfilled, (state, action) => {
                state.loading = false;
                state.offers.unshift(action.payload);
            })
            .addCase(createOfferAsync.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            /* FETCH */
            .addCase(fetchOffersAsync.fulfilled, (state, action) => {
                state.offers = action.payload;
            })
        /* DELETE */  // BUG 2: deleteOfferAsync.fulfilled handler is MISSING entirely
    },
});

export default offerSlice.reducer;