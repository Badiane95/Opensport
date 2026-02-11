import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navigation from "./components/Navigation";
import Home from "./pages/Home";
import About from "./pages/About";
import MunicipalDashboard from "./pages/MunicipalDashboard";
import ReservationCalendar from "./pages/ReservationCalendar";
import SchoolReservation from "./pages/SchoolReservation";
import PunctualReservation from "./pages/PunctualReservation";
import EquipmentManagement from "./pages/EquipmentManagement";
import UserProfile from "./pages/UserProfile";
import MaintenancePlanning from "./pages/MaintenancePlanning";
import PricingManagement from "./pages/PricingManagement";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/?"} component={Home} />
      <Route path={"/about"} component={About} />
      <Route path={"/dashboard"} component={MunicipalDashboard} />
      <Route path={"/calendar"} component={ReservationCalendar} />
      <Route path={"/reserve/school"} component={SchoolReservation} />
      <Route path={"/reserve/punctual"} component={PunctualReservation} />
      <Route path={"/equipment"} component={EquipmentManagement} />
      <Route path={"/maintenance"} component={MaintenancePlanning} />
      <Route path={"/pricing"} component={PricingManagement} />
      <Route path={"/profile"} component={UserProfile} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Navigation />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
