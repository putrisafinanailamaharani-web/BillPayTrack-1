import { Switch, Route } from "wouter";
import { StoreProvider } from "@/lib/store";
import { LanguageProvider } from "@/lib/i18n";
import { Toaster } from "@/components/ui/toaster";
import Dashboard from "@/pages/dashboard";
import Bills from "@/pages/bills";
import Expenses from "@/pages/expenses";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/bills" component={Bills} />
      <Route path="/expenses" component={Expenses} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <LanguageProvider>
      <StoreProvider>
        <Layout>
          <Router />
          <Toaster />
        </Layout>
      </StoreProvider>
    </LanguageProvider>
  );
}

export default App;
