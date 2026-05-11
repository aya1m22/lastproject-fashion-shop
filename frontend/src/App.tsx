import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Men from "./pages/Men";
import Women from "./pages/Women";
import Babies from "./pages/Babies";
import AIStylist from "./pages/AIStylist";
import AIChatAssistant from "./pages/AIChatAssistant";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Profile from "./pages/Profile";
import Auth from "./pages/Auth";
import AdminDashboard from "./pages/AdminDashboard";
import Accessories from "./pages/Accessories";
import Invoice from "./pages/Invoice";
import Checkout from "./pages/Checkout";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/men"} component={Men} />
      <Route path={"/women"} component={Women} />
      <Route path={"/babies"} component={Babies} />
      <Route path={"/ai-stylist"} component={AIStylist} />
      <Route path={"/ai-chat"} component={AIChatAssistant} />
      <Route path={"/quick-help"} component={AIChatAssistant} />
      <Route path={"/product/:id"} component={ProductDetail} />
      <Route path={"/cart"} component={Cart} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/auth"} component={Auth} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/accessories"} component={Accessories} />
      <Route path={"/invoice/:id"} component={Invoice} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
