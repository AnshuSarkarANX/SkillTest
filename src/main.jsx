/* eslint-disable react-refresh/only-export-components */

import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router";
import { Analytics } from "@vercel/analytics/react";
import "./index.css";
import App from "./App.jsx";
import TopBar from "./Components/TopBar.jsx";
import BottomBar from "./Components/BottomBar.jsx";
import { Toaster } from "react-hot-toast";
import { bottomBar, padding, topBar } from "./state/store.js";
import LoginPage from "./Pages/login/LoginPage.jsx";
import OtpPage from "./Pages/login/OtpPage.jsx";
import OnboardingPage from "./Pages/onboarding/OnboardingPage.jsx";
import Name from "./Pages/onboarding/Name.jsx";
import Gender from "./Pages/onboarding/Gender.jsx";
import BirthDate from "./Pages/onboarding/BirthDate.jsx";
import Specialization from "./Pages/onboarding/Specialization.jsx";
import Details from "./Pages/onboarding/Details.jsx";
import SoftSkillsPage from "./Pages/onboarding/SoftSkillsPage.jsx";
import TechSkillsPage from "./Pages/onboarding/TechSkillsPage.jsx";
import Resource from "./Pages/resources/Resource.jsx";
import MyCourses from "./Pages/resources/MyCourses.jsx";
import Skills from "./Pages/skills/Skills.jsx";
import { useLocation } from "react-router";
import UploadCv from "./Pages/onboarding/UploadCv.jsx";
import Profile from "./Pages/profile/Profile.jsx";
import MyAccount from "./Pages/myAccount/MyAccount.jsx";
import EditProfile from "./Pages/profile/EditProfile.jsx";
import EditSoftSkils from "./Pages/profile/EditSoftSkils.jsx";
import EditTechSkills from "./Pages/profile/EditTechSkills.jsx";
import SkillDetails from "./Pages/skills/SkillDetails.jsx";
import Process from "./Pages/skills/Process.jsx";
import SelectLevel from "./Pages/skills/SelectLevel.jsx";
import SkillTest from "./Pages/tests/SkillTest.jsx";
import TestInstructions from "./Pages/tests/TestInstructions.jsx";
import TestPage from "./Pages/tests/TestPage.jsx";
import ProgressPage from "./Pages/tests/ProgressPage.jsx";
import Result from "./Pages/tests/Result.jsx";
import WelcomePage from "./Pages/welcome/WelcomePage.jsx";
import PastTests from "./Pages/tests/PastTests.jsx";
import ApiKey from "./Pages/myAccount/ApiKey.jsx";
import InterviewPage from "./Pages/interview/InterviewPage.jsx"
import PreInterViewDetails from "./Pages/interview/PreInterViewDetails.jsx";
import InteviewInstructions from "./Pages/interview/InteviewInstructions.jsx";

const ProtectedRoute = ({ children }) => {
  {
    /*For number inputs only*/
  }
  document.addEventListener(
    "wheel",
    function (e) {
      if (document.activeElement.type === "number") {
        // Prevents scroll-based number increment/decrement
        e.preventDefault();
      }
    },
    { passive: false },
  );

  document.addEventListener("keydown", function (e) {
    if (document.activeElement.type === "number") {
      // Prevents arrow key-based number increment/decrement
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
      }
    }
  });
  const location = useLocation();
  const isAuthenticated = localStorage.getItem("token");
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  const ftl = JSON.parse(localStorage.getItem("userDetails")).FTL;
  if (ftl && location.pathname == "/") {
    return <Navigate to="/welcome" />;
  }

  return children;
};
const AuthRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("email");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppLayout = () => {
  const useBottomBar = bottomBar((state) => state);
  const usePadding = padding((state) => state);
  const useTopBar = topBar((state) => state);
  const routerLocation = useLocation();
  const isInterviewRoute = routerLocation.pathname.split("/")[1] === "interview";
  useEffect(() => {
    if (routerLocation.pathname === "/") {
      usePadding.setActive(false);
      useTopBar.setHome(true);
      useTopBar.setHasBackButton(false);
    } else if (routerLocation.pathname === "/welcome") {
      usePadding.setActive(false);
      useTopBar.setHome(false);
      useBottomBar.setActive(false);
      useTopBar.setHasBackButton(false);
    } else if (
      routerLocation.pathname === "/test" ||
      routerLocation.pathname.split("/")[1] === "interview"
    ) {
      usePadding.setActive(true);
      useTopBar.setHome(false);
      useTopBar.setHasBackButton(false);
      useBottomBar.setActive(false);
    } else {
      usePadding.setActive(true);
      useTopBar.setHome(false);
      useTopBar.setHasBackButton(true);
    }
    console.log("location", routerLocation.pathname.split("/"));
    window.scrollTo(0, 0);
  }, [routerLocation.pathname]);
  return (
    <div className={`max-w-[840px] mx-auto relative flex flex-col bg-secondary/10 ${isInterviewRoute ? "h-dvh overflow-hidden" : "min-h-screen"}`}>
      <TopBar />
      <div
        className={`flex-1 min-h-0 page-transition2 overflow-x-hidden ${isInterviewRoute ? "overflow-y-hidden p-0" : `${usePadding.isActive ? "px-[20px]" : ""} ${["test", ""].includes(routerLocation.pathname.slice(1)) ? "" : "py-[20px]"}`}`}
        key={routerLocation.pathname}
      >
        <Outlet />
      </div>
      {useBottomBar.isActive && <BottomBar />}

      {/* Add ToastContainer here */}
      <Toaster />
    </div>
  );
};

const appRoute = createBrowserRouter([
  // Auth Routes
  {
    path: "/login",
    element: (
      <AuthRoute>
        <div className="max-w-[600px] mx-auto min-h-screen grid place-items-center overflow-hidden">
          <div className="page-transition w-full">
            <LoginPage />
          </div>

          <Toaster />
        </div>
      </AuthRoute>
    ),
  },
  {
    path: "/otp",
    element: (
      <div className="max-w-[600px] mx-auto min-h-screen grid place-items-center overflow-hidden">
        <div className="page-transition w-full">
          <OtpPage />
        </div>
        <Toaster />
      </div>
    ),
  },
  // Protected Routes
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <App />,
      },
      { path: "*", element: <App /> },
      {
        path: "/onboarding",
        element: <OnboardingPage />,
        children: [
          { path: "details", element: <Details /> },
          { path: "upload-cv", element: <UploadCv /> },
          { path: "name", element: <Name /> },
          { path: "gender", element: <Gender /> },
          { path: "birthdate", element: <BirthDate /> },
          { path: "qualification", element: <Specialization /> },
          { path: "soft-skills", element: <SoftSkillsPage /> },
          { path: "tech-skills", element: <TechSkillsPage /> },
        ],
      },
      { path: "/account", element: <MyAccount /> },
      { path: "/welcome", element: <WelcomePage /> },
      { path: "/resources", element: <Resource /> },
      { path: "/my-courses", element: <MyCourses /> },
      { path: "/add-resource", element: <MyCourses /> },
      { path: "/skills", element: <Skills /> },
      { path: "/skills/:skill", element: <SkillDetails /> },
      { path: "/profile", element: <Profile /> },
      { path: "/certificates", element: <MyCourses /> },
      { path: "/edit-profile", element: <EditProfile /> },
      { path: "/edit/soft-skills", element: <EditSoftSkils /> },
      { path: "/edit/tech-skills", element: <EditTechSkills /> },
      { path: "/process", element: <Process /> },
      { path: "/select-level", element: <SelectLevel /> },
      { path: "/skill-test", element: <SkillTest /> },
      { path: "/test-instructions", element: <TestInstructions /> },
      { path: "/test", element: <TestPage /> },
      { path: "/view-progress", element: <ProgressPage /> },
      { path: "/all-questions", element: <ProgressPage /> },
      { path: "/result", element: <Result /> },
      { path: "/result/:testId", element: <Result /> },
      { path: "/past-tests", element: <PastTests /> },
      { path: "/user-key", element: <ApiKey /> },
      { path: "/interview-instructions", element: <InteviewInstructions /> },
      { path: "/interview/:sessionId", element: <InterviewPage /> },
      { path: "/pre-interview", element: <PreInterViewDetails /> },
    ],
  },
]);
createRoot(document.getElementById("root")).render(
  <>
    <RouterProvider router={appRoute}/>
  <Analytics />
  </>
);
