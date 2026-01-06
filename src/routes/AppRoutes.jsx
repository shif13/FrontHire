import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "../layout/Layout";
import Home from "../pages/Home";
import LandingPage from "../pages/LandingPage";
import SignupManpower from "../pages/AccountManpower";
import AccountEquipment from "../pages/AccountEquipOwner";
import AccountConsultant from "../pages/AccountConsultant";
import SignUp from "../pages/Signup";
import ManpowerDashboard from "../components/ManpowerDashboard";
import EquipmentDashboard from "../components/EquipmentDashboard";
import ConsultantDashboard from "../components/ConsultantDashboard"
import ManpowerFinder from "../components/ManpowerFinder";
import EquipmentFinder from "../components/EquipmentFinder";
import UniversalSearch from "../pages/UniversalSearch";
import AddEditFreelancerForm from "../components/AddFreelancer";
import RoleSelectionLogin from '../pages/RoleSelectionLogin';
import AccountJobPoster from "../pages/AccountJobPoster";
import JobPosterDashboard from "../components/JobPosterDashboard";
import JobBrowser from "../components/JobBrowser";
import JobDetails from "../components/JobDetails";


export default function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Routes WITH Navbar & Footer */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/landing" element={<LandingPage />} />
          <Route path="/signup/manpower" element={<SignupManpower />} />
          <Route path="/signup/equipment" element={<AccountEquipment />} />
          <Route path="/signup/consultant" element={<AccountConsultant/>} />
          <Route path="/signup/job-poster" element={<AccountJobPoster />} />
          <Route path="/search" element={<UniversalSearch />} />
                  <Route path="/manpower-finder" element={<ManpowerFinder />} />
        <Route path="/equipment" element={<EquipmentFinder />} />

          <Route path="/jobs" element={<JobBrowser />} />
        <Route path="/jobs/:id" element={<JobDetails />} />  
                  </Route>

        {/* Routes WITHOUT Navbar & Footer (Authentication & Dashboards) */}
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<RoleSelectionLogin />} />
        <Route path="/manpowerdashboard" element={<ManpowerDashboard />} />
        <Route path="/equipmentdashboard" element={<EquipmentDashboard />} />
        <Route path="/consultantdashboard" element={<ConsultantDashboard />} />
        <Route path="/consultantdashboard" element={<ConsultantDashboard />} />
        <Route path="/consultant/add-freelancer" element={<AddEditFreelancerForm />} />
        <Route path="/consultant/add-freelancer/:id" element={<AddEditFreelancerForm />} />
        <Route path="/jobposterdashboard" element={<JobPosterDashboard />} />
          
      </Routes>
    </Router>
  );
}
