
import { configureStore } from '@reduxjs/toolkit';
import userReducer from '../features/auth/userSlice'
import searchReducer from '../features/search/searchSlice'
import cvReducer from '../features/cv/cvSlice'
import assessmentReducer from '../features/Assessments/AssessmentSlice'
import offerReducer from '../features/offer/OfferSlice'
import interviewReducer from '../features/interview/InterviewSlice'

export const store = configureStore({
  reducer: {
    user: userReducer,
    search: searchReducer,
    cv: cvReducer,
    assessment: assessmentReducer,
    offer: offerReducer,
    interview: interviewReducer,
  },
});
``