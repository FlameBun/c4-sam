import { Routes, Route } from "react-router-dom";
import Layout from "./components/layouts/Layout";
import ImportPage from "./features/import/pages/ImportPage";
import LoginPage from "./features/auth/pages/LoginPage";

export default function AppRoutes() {
  // probably group routes BY FEATURE later in the future
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />

      {/* student routes */}
      {/* <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/enrollment" element={<EnrollmentPage />} />
      <Route path="/enrollment/shopping-cart" element={<ShoppingCartPage />} />
      <Route path="/schedule-planning" element={<SchedulePlanningPage />} />
      <Route path="/degree-requirements" element={<DegreeRequirementsPage />} />
      <Route path="/declare-program" element={<DeclareProgramPage />} />
      <Route path="/academic-history" element={<AcademicHistoryPage />} /> */}

      {/* instructor routes */}
      {/* <Route path="/my-classes" element={<MyClassesPage />} />
      <Route path="/waivers/time-conflict" element={<WaiverTimeConflictPage />} />
      <Route
        path="/incomplete-deadline-change-request"
        element={<IncompleteDeadlineChangeRequestPage />}
      /> */}

      {/* registrar routes */}
      {/* <Route path="/users" element={<UsersPage />} /> */}
      <Route
        path="/import/user-data"
        element={
          <Layout>
            <ImportPage />
          </Layout>
        }
      />
      <Route
        path="/import/course-catalog"
        element={
          <Layout>
            <ImportPage />
          </Layout>
        }
      />
      <Route
        path="/import/class-schedule"
        element={
          <Layout>
            <ImportPage />
          </Layout>
        }
      />
      <Route
        path="/import/degree-requirements"
        element={
          <Layout>
            <ImportPage />
          </Layout>
        }
      />
      <Route
        path="/import/academic-calendar"
        element={
          <Layout>
            <ImportPage />
          </Layout>
        }
      />

      {/* advisor routes */}
      {/* <Route path="/students" element={<StudentsPage />} />
      <Route path="/requests/programs" element={<ProgramRequestsPage />} />
      <Route path="/requests/waivers" element={<WaiverRequestsPage />} /> */}

      {/* shared routes */}
      {/* <Route path="/course-catalog" element={<CourseCatalogPage />} />
      <Route path="/class-search" element={<ClassSearchPage />} /> */}
    </Routes>
  );
}
