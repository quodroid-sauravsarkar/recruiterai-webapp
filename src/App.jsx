import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/layout/Layout';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Candidates from './pages/Candidates';
import CandidateDetails from './pages/CandidateDetails';
import Settings from './pages/Settings';
import Reports from './pages/Reports';
import Team from './pages/Team';
import Notifications from './pages/Notifications';

function App() {
  return (
    <AppProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/candidates/:candidateId" element={<CandidateDetails />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/team" element={<Team />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </Layout>
    </AppProvider>
  );
}

export default App;
