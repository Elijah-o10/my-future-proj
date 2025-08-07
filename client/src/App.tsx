import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "./pages/home";
import Services from "./pages/services";
import Marketplace from "./pages/marketplace";
import Profile from "./pages/profile";
import ServiceDetail from "./pages/service-detail";
import ProductDetail from "./pages/product-detail";
import Auth from "./pages/auth";
import Dashboard from "./pages/dashboard";
import ComingSoon from "./pages/coming-soon";
import Nearby from "./pages/nearby";
import AboutCreator from "./pages/about-creator";
import Messages from "./pages/messages";
import Chat from "./pages/chat";
import Help from "./pages/help";
import AdminMessages from "./pages/admin-messages";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/services" component={Services} />
      <Route path="/nearby" component={AboutCreator} />
      <Route path="/help" component={Help} />
      <Route path="/admin/messages" component={AdminMessages} />
      <Route path="/messages" component={Messages} />
      <Route path="/messages/:conversationId" component={Chat} />
      <Route path="/service/:id" component={ServiceDetail} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/profile/:id" component={Profile} />
      <Route path="/auth" component={Auth} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/services/new" component={ComingSoon} />
      <Route path="/services/edit/:id" component={ComingSoon} />
      <Route path="/products/new" component={ComingSoon} />
      <Route path="/products/edit/:id" component={ComingSoon} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
