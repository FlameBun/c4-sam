import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "../components/layouts/Layout";
import ImportPage from "../features/import/pages/ImportPage";
import LoginPage from "../features/auth/pages/LoginPage";
import ProtectedRoute from "./guards/ProtectedRoute";
import PublicRoute from "./guards/PublicRoute";

export default function AppRoutes() {
  // probably group routes BY FEATURE later in the future
  return (
    <Routes>
      {/* TEMPORARY ROUTE */}
      <Route element={<PublicRoute />}>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>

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

      <Route element={<ProtectedRoute allowedRoles={["registrar"]} />}>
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
      </Route>

      {/* advisor routes */}
      {/* <Route path="/students" element={<StudentsPage />} />
      <Route path="/requests/programs" element={<ProgramRequestsPage />} />
      <Route path="/requests/waivers" element={<WaiverRequestsPage />} /> */}

      {/* shared routes */}
      {/* <Route path="/course-catalog" element={<CourseCatalogPage />} />
      <Route path="/class-search" element={<ClassSearchPage />} /> */}

      <Route path="/unauthorized" element={<h1>403 - Forbidden</h1>} />
      <Route path="/404" element={<h1>404 - Page Not Found</h1>} />
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}
