import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { ComingSoonPage } from "@/pages/ComingSoonPage";
import { ContestantProfilePage } from "@/pages/ContestantProfilePage";
import { ContestantsPage } from "@/pages/ContestantsPage";
import { EditionPage } from "@/pages/EditionPage";
import { FounderPage } from "@/pages/FounderPage";
import { HallOfFamePage } from "@/pages/HallOfFamePage";
import { HomePage } from "@/pages/HomePage";
import { NewsArticlePage } from "@/pages/NewsArticlePage";
import { NewsPage } from "@/pages/NewsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { StyleguidePage } from "@/pages/StyleguidePage";

const soonRoutes = [
  "auth/login",
  "auth/signup",
  "me",
  "me/profile",
  "me/register",
  "admin",
  "admin/edition",
  "admin/registrations",
  "admin/voting",
  "admin/content",
  "admin/audit",
];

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
      { path: "dev/styleguide", element: <StyleguidePage /> },
      ...soonRoutes.map((path) => ({ path, element: <ComingSoonPage /> })),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
