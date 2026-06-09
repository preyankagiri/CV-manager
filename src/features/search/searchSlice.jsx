
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    search: "",
    technology: "",
    status: "",
    level: ""
};

const searchSlice = createSlice({
    name: "search",
    initialState,
    reducers: {
        setSearch: (state, action) => { state.search = action.payload; },
        setTechnology: (state, action) => { state.technology = action.payload; },
        setStatus: (state, action) => { state.status = action.payload; },
        setLevel: (state, action) => { state.level = action.payload; },
    }
});

export const { setSearch, setTechnology, setStatus, setLevel } = searchSlice.actions;
export default searchSlice.reducer;
