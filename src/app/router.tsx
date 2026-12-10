import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { RouteErrorPage } from "@/app/RouteErrorPage";
import { RequireAdmin, RequireContestant } from "@/app/guards";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { NotFoundPage } from "@/pages/NotFoundPage";

const AdminLayout = lazy(() =>
  import("@/app/AdminLayout").then((module) => ({ default: module.AdminLayout })),
);
const ContestantLayout = lazy(() =>
  import("@/app/ContestantLayout").then((module) => ({
    default: module.ContestantLayout,
  })),
);
const AdminAuditPage = lazy(() =>
  import("@/pages/AdminAuditPage").then((module) => ({ default: module.AdminAuditPage })),
);
const AdminContentPage = lazy(() =>
  import("@/pages/AdminContentPage").then((module) => ({
    default: module.AdminContentPage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import("@/pages/AdminDashboardPage").then((module) => ({
    default: module.AdminDashboardPage,
  })),
);
const AdminEditionPage = lazy(() =>
  import("@/pages/AdminEditionPage").then((module) => ({
    default: module.AdminEditionPage,
  })),
);
const AdminRegistrationsPage = lazy(() =>
  import("@/pages/AdminRegistrationsPage").then((module) => ({
    default: module.AdminRegistrationsPage,
  })),
);
const AdminVotingPage = lazy(() =>
  import("@/pages/AdminVotingPage").then((module) => ({ default: module.AdminVotingPage })),
);
const ContestantDashboardPage = lazy(() =>
  import("@/pages/ContestantDashboardPage").then((module) => ({
    default: module.ContestantDashboardPage,
  })),
);
const ContestantProfilePage = lazy(() =>
  import("@/pages/ContestantProfilePage").then((module) => ({
    default: module.ContestantProfilePage,
  })),
);
const ContestantsPage = lazy(() =>
  import("@/pages/ContestantsPage").then((module) => ({ default: module.ContestantsPage })),
);
const EditionPage = lazy(() =>
  import("@/pages/EditionPage").then((module) => ({ default: module.EditionPage })),
);
const FounderPage = lazy(() =>
  import("@/pages/FounderPage").then((module) => ({ default: module.FounderPage })),
);
const HallOfFamePage = lazy(() =>
  import("@/pages/HallOfFamePage").then((module) => ({
    default: module.HallOfFamePage,
  })),
);
const HomePage = lazy(() =>
  import("@/pages/HomePage").then((module) => ({ default: module.HomePage })),
);
const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((module) => ({ default: module.LoginPage })),
);
const NewsArticlePage = lazy(() =>
  import("@/pages/NewsArticlePage").then((module) => ({
    default: module.NewsArticlePage,
  })),
);
const NewsPage = lazy(() =>
  import("@/pages/NewsPage").then((module) => ({ default: module.NewsPage })),
);
const ProfileBuilderPage = lazy(() =>
  import("@/pages/ProfileBuilderPage").then((module) => ({
    default: module.ProfileBuilderPage,
  })),
);
const RegisterPage = lazy(() =>
  import("@/pages/RegisterPage").then((module) => ({ default: module.RegisterPage })),
);
const SignupPage = lazy(() =>
  import("@/pages/SignupPage").then((module) => ({ default: module.SignupPage })),
);
const StyleguidePage = lazy(() =>
  import("@/pages/StyleguidePage").then((module) => ({
    default: module.StyleguidePage,
  })),
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Suspense fallback={<PageSkeleton cards={3} />}>
        <AppShell />
      </Suspense>
    ),
    errorElement: <RouteErrorPage />,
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
              { path: "admin/voting", element: <AdminVotingPage /> },
              { path: "admin/content", element: <AdminContentPage /> },
              { path: "admin/audit", element: <AdminAuditPage /> },
            ],
          },
        ],
      },
      { path: "dev/styleguide", element: <StyleguidePage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
