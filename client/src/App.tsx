import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/hooks/use-auth";
import Home from "@/pages/home";
import QuestionDetail from "@/pages/question-detail";
import Editor from "@/pages/editor";
import Profile from "@/pages/profile";
import Auth from "@/pages/auth";
import NotFound from "@/pages/not-found";
import Spaces from "@/pages/spaces";
import Topics from "@/pages/topics";
import Search from "@/pages/search";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/auth" component={Auth} />
      <Route path="/question/:slug" component={QuestionDetail} />
      <Route path="/ask" component={Editor} />
      <Route path="/profile" component={Profile} />
      <Route path="/profile/:id" component={Profile} />
      <Route path="/spaces" component={Spaces} />
      <Route path="/space/:slug" component={Spaces} />
      <Route path="/topics" component={Topics} />
      <Route path="/topic/:slug" component={Topics} />
      <Route path="/search" component={Search} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
