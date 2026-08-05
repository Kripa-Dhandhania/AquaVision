import { createBrowserRouter, Navigate } from "react-router";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { Dashboard } from "./pages/Dashboard";
import { Analysis } from "./pages/Analysis";
import { ResultsPage } from "./pages/ResultsNew";
import { History } from "./pages/History";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { ScanningPage } from "./pages/scanning";
import { ReportPage } from "./pages/report";
import { NotFoundPage } from "./pages/not-found";
import { AppLayout } from "./components/AppLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Landing />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  // Top-level aliases for direct navigation links
  {
    path: "/analyze",
    element: <Navigate to="/app/analysis" replace />,
  },
  {
    path: "/scanning",
    element: <Navigate to="/app/scanning" replace />,
  },
  {
    path: "/results/:id",
    element: <Navigate to="/app/results/:id" replace />,
  },
  {
    path: "/report/:id",
    element: <Navigate to="/app/reports/:id" replace />,
  },
  {
    path: "/app",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "analysis",
        element: <Analysis />,
      },
      {
        path: "scanning",
        element: <ScanningPage />,
      },
      {
        path: "results/:id",
        element: <ResultsPage />,
      },
      {
        path: "history",
        element: <History />,
      },
      {
        path: "reports",
        element: <Reports />,
      },
      {
        path: "reports/:id",
        element: <ReportPage />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
