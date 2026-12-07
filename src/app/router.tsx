import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { ComingSoonPage } from "@/pages/ComingSoonPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { StyleguidePage } from "@/pages/StyleguidePage";

const soonRoutes = [
  "edition",
  "contestants",
  "contestants/:id",
  "hall-of-fame",
  "founder",
  "news",
  "news/:slug",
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
      { path: "dev/styleguide", element: <StyleguidePage /> },
      ...soonRoutes.map((path) => ({ path, element: <ComingSoonPage /> })),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
