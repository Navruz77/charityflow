import HomePage from "./pages/HomePage.jsx";
import CalculatorPage from "./pages/CalculatorPage.jsx";
import StatusPage from "./pages/StatusPage.jsx";
import PlannerPage from "./pages/PlannerPage.jsx";

export const routes = [
  { path: "/", label: "Home", component: HomePage },
  { path: "/calculator", label: "Calculator", component: CalculatorPage },
  { path: "/status", label: "Status", component: StatusPage },
  { path: "/planner", label: "Planner", component: PlannerPage },
];

export function findRoute(path) {
  return routes.find((r) => r.path === path) ?? routes[0];
}
