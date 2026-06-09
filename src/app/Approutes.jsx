import { Routes, Route } from "react-router-dom";
import Login from "../features/auth/Login";
import Dashboard from "../Dashboard/Dashboard";
import Home from "../Dashboard/Home";
import CV from "../features/cv/CV";
import Assessments from "../features/Assessments/Assessments";
import OfferManagement from "../features/offer/OfferManagement";
import InterviewScheduling from "../features/interview/InterviewScheduling";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />}>
                <Route index element={<Home />} />
                <Route path="cv-collection" element={<CV />} />
                <Route path="assessments" element={<Assessments />} />
                <Route path="interviews" element={<InterviewScheduling />} />
                <Route path="offers" element={<OfferManagement />} />
            </Route>
        </Routes>
    );
};

export default AppRoutes;