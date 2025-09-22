import { createBrowserRouter } from 'react-router-dom'
import App from '../App'

// pages
import Landing from '../pages/landingpages/landingpages'
import JobListing from '../pages/jobs/JobListing'
import JobDetail from '../pages/jobs/JobDetail'
import ApplyPage from '../pages/apply/ApplyPage'
import DashboardCPMI from '../pages/dashboard/DashboardCPMI'
import AdminDashboard from '../pages/admin/AdminDashboard'
import CompanyProfile from '../pages/company/CompanyProfile'
import AccountProfile from '../pages/account/AccountProfile'
import EmployerJobs from '../pages/employer/EmployerJobs'
import ReferDashboard from '../pages/refer/ReferDashboard'
import SubmitJob from '../pages/refer/SubmitJob'   // ⬅️ tambahin ini

// auth pages
import SignIn from '../pages/auth/SignIn'
import SignUp from '../pages/auth/SignUp'

// guards
import RequireAuth from './RequireAuth'
import RequireGuest from './RequireGuest'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      // landing page
      { index: true, element: <Landing /> },

      // job pages (public)
      { path: 'jobs', element: <JobListing /> },
      { path: 'jobs/:jobId', element: <JobDetail /> },

      // auth pages (guest only)
      { path: 'signin', element: <RequireGuest><SignIn /></RequireGuest> },
      { path: 'signup', element: <RequireGuest><SignUp /></RequireGuest> },

      // protected pages (must login)
      { path: 'apply', element: <RequireAuth><ApplyPage /></RequireAuth> },
      { path: 'dashboard', element: <RequireAuth><DashboardCPMI /></RequireAuth> },
      { path: 'admin', element: <RequireAuth><AdminDashboard /></RequireAuth> },
      { path: 'account', element: <RequireAuth><AccountProfile /></RequireAuth> },
      { path: 'employer', element: <RequireAuth><EmployerJobs /></RequireAuth> },

      // public
      { path: 'company', element: <CompanyProfile /> },
      { path: 'refer/dashboard', element: <ReferDashboard /> },
      { path: 'refer/submit-job', element: <SubmitJob /> },   // ⬅️ baru
    ]
  }
])
