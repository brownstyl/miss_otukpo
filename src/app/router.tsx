import { createBrowserRouter } from "react-router-dom";
import { AdminLayout } from "@/app/AdminLayout";
import { AppShell } from "@/app/AppShell";
import { ContestantLayout } from "@/app/ContestantLayout";
import { RequireAdmin, RequireContestant } from "@/app/guards";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { AdminEditionPage } from "@/pages/AdminEditionPage";
import { AdminRegistrationsPage } from "@/pages/AdminRegistrationsPage";
import { ComingSoonPage } from "@/pages/ComingSoonPage";
import { ContestantDashboardPage } from "@/pages/ContestantDashboardPage";
import { ContestantProfilePage } from "@/pages/ContestantProfilePage";
import { ContestantsPage } from "@/pages/ContestantsPage";
import { EditionPage } from "@/pages/EditionPage";
import { FounderPage } from "@/pages/FounderPage";
import { HallOfFamePage } from "@/pages/HallOfFamePage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { NewsArticlePage } from "@/pages/NewsArticlePage";
import { NewsPage } from "@/pages/NewsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProfileBuilderPage } from "@/pages/ProfileBuilderPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { SignupPage } from "@/pages/SignupPage";
import { StyleguidePage } from "@/pages/StyleguidePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "edition", element: <EditionPage /> },
      { path: "contestants", element: <ContestantsPage /> },
      { path: "contestants/:id", element: <ContestantProfilePage /> },
      { path: "hall-of-fame", element: <HallOfFamePage /> },
      { path: "founder", element: <FounderPage /> },
      { path: "news", element: <NewsPage /> },
      { path: "news/:slug", element: <NewsArticlePage /> },
      { path: "auth/login", element: <LoginPage /> },
      { path: "auth/signup", element: <SignupPage /> },
      {
        element: <RequireContestant />,
        children: [
          {
            element: <ContestantLayout />,
            children: [
              { path: "me", element: <ContestantDashboardPage /> },
              { path: "me/profile", element: <ProfileBuilderPage /> },
              { path: "me/register", element: <RegisterPage /> },
            ],
          },
        ],
      },
      {
        element: <RequireAdmin />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { path: "admin", element: <AdminDashboardPage /> },
              { path: "admin/registrations", element: <AdminRegistrationsPage /> },
              { path: "admin/edition", element: <AdminEditionPage /> },
              { path: "admin/voting", element: <ComingSoonPage /> },
              { path: "admin/content", element: <ComingSoonPage /> },
              { path: "admin/audit", element: <ComingSoonPage /> },
            ],
          },
        ],
      },
      { path: "dev/styleguide", element: <StyleguidePage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
