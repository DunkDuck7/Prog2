import { createBrowserRouter } from "react-router";
import Login from "./components/login/Login";
import Startup, { startupAction } from "./components/startup/Startup";
import Signup from "./components/login/Signup";
import RecipeCatalogue from "./components/recipes/RecipeCatalogue";
import FinancePage from "./components/finance/pages/FinancePage";
import Dashboard from "./components/dashboard/Dashboard";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
    index: true,
  },
  {
    path: "/login",
    element: <Login />,
    index: true,
  },
  {
    path: "/startup",
    element: <Startup />,
    action: startupAction,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/recipes",
    element: <RecipeCatalogue />,
  },
  {
    path: "/finance",
    element: <FinancePage />
  },
  {
    path: "/dashboard", 
    element: <Dashboard />,
  },
]);

export default router;
