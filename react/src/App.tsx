import { useMemo } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { FlowFormClient } from "./lib/flowform";
import FormList from "./components/FormList";
import RoutedForm from "./components/RoutedForm";
import NotFound from "./components/NotFound";
import { ErrorBoundary } from "./components/ErrorBoundary";

export default function App() {
  const client = useMemo(() => {
    const baseUrl =
      import.meta.env.VITE_FLOWFORM_URL ?? "http://localhost:8000";
    // No token: browser code must never hold an API token, so the client uses the guest routes.
    return new FlowFormClient(baseUrl);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<FormList client={client} />} />
          <Route
            path="/forms/:uuid"
            element={<RoutedForm client={client} />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
