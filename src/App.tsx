import React, { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProtectedRoute from "./routes/components/ProtectedRoute";
import { PermissionProvider } from "./routes/context/PermissionContext";
import { CountProvider } from "./contexts/CountContext";
import RouteChangeHandler from "./layout/navigation/RouteChangeHandler";
import SensitiveContextMenuGuard from "./layout/SensitiveContextMenuGuard";
import Login from "./pages/auth/Login";
import ResetPassword from "./pages/auth/ResetPassword";
import SetPassword from "./pages/auth/SetPassword";
import ForgotPassword from "./pages/auth/ForgotPassword";
import Unauthorized from "./pages/Unauthorized";
import Dashboard from "./pages/Dashboard";
import ViewCase from "./pages/case-management/ViewCase";
import CreateCase from "./features/case-management/create-case/CreateCase";
import { appRoutes } from "./routes/routeConfig";
import MainLayout from "./layout/MainLayout";
import CaseLayout from "./layout/CaseLayout";
import NotificationsLayout from "./layout/NotificationsLayout";
import SystemNotifications from "./pages/general/SystemNotifications";
import CreateRequestManagementCase from "./pages/request-management/CreateRequestManagementCase";
import ViewRequestManagementCase from "./pages/request-management/ViewRequestManagementCase";
import RequestList from "./pages/request-management/RequestList";
import { getSubhost } from "./utils/api-functions";
import Support from "./pages/help-support/Support";
import SessionTimeOut from "./pages/SessionTimeOut";
import CaseViewLayout from "./layout/CaseViewLayout";
import ViewCaseNew from "./pages/case-management/ViewCaseNew";
import TatExtensionApproval from "./features/case-management/update-case/components/TatExtensionApproval";
import CaseListPage from "./pages/case-management/CaseListPage";

const queryClient = new QueryClient();

const App: React.FC = () => {
  useEffect(() => {
    const subhost = getSubhost();
    document.title =
      {
        asianpaints: "LM Tool",
        ppgasianpaints: "LM Tool",
      }[subhost] ?? "FraudSentinel 360";
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <SensitiveContextMenuGuard />
      <RouteChangeHandler />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/authentication/forgot-password"
          element={<ForgotPassword />}
        />
        <Route
          path="/authentication/reset-password"
          element={<ResetPassword />}
        />
        <Route path="/set-password" element={<SetPassword />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/session-timeout" element={<SessionTimeOut />} />
        <Route
          element={
            <ProtectedRoute>
              <PermissionProvider>
                <CountProvider>
                  <CaseLayout />
                </CountProvider>
              </PermissionProvider>
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <PermissionProvider>
                <CountProvider>
                  <MainLayout />
                </CountProvider>
              </PermissionProvider>
            </ProtectedRoute>
          }
        >
          {appRoutes
            .filter(
              (r) =>
                !r.path.startsWith("/cases") &&
                !r.path.startsWith("/case-management") &&
                !r.path.startsWith("/request-management")
            )
            .map(({ path, element }) => (
              <Route key={path} path={path} element={element} />
            ))}
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <PermissionProvider>
                <CountProvider>
                  <CaseLayout />
                </CountProvider>
              </PermissionProvider>
            </ProtectedRoute>
          }
        >
          <Route path="/cases" element={<CaseListPage />} />
          <Route path="/case-management/view/:id" element={<ViewCase />} />
          <Route path="/case-management/create-case" element={<CreateCase />} />
          <Route path="/help-support" element={<Support />} />
          <Route
            path="/request-management/submissions"
            element={<RequestList tab="Submissions" />}
          />
          <Route
            path="/request-management/approvals"
            element={<RequestList tab="Approvals" />}
          />
          <Route
            path="/request-management/all-requests"
            element={<RequestList tab="AllRequests" />}
          />
          <Route
            path="/request-management/create-submission"
            element={<CreateRequestManagementCase />}
          />
          <Route
            path="/request-management/view/:requestId"
            element={<ViewRequestManagementCase />}
          />
          <Route
            path="/tat-extension-requests"
            element={<TatExtensionApproval />}
          />
        </Route>
        <Route
          element={
            <ProtectedRoute>
              <PermissionProvider>
                <CountProvider>
                  <NotificationsLayout />
                </CountProvider>
              </PermissionProvider>
            </ProtectedRoute>
          }
        >
          <Route path="/notifications" element={<SystemNotifications />} />
        </Route>
        <Route
          element={
            <ProtectedRoute>
              <PermissionProvider>
                <CountProvider>
                  <CaseViewLayout />
                </CountProvider>
              </PermissionProvider>
            </ProtectedRoute>
          }
        >
          <Route
            path="/case-management/view-new/:id"
            element={<ViewCaseNew />}
          />
        </Route>
      </Routes>
    </QueryClientProvider>
  );
};

export default App;
