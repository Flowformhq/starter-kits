import { useMemo } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { FlowFormClient } from "./lib/flowform";
import FormList from "./components/FormList";
import FormRenderer from "./components/FormRenderer";
import NotFound from "./components/NotFound";
import { ErrorBoundary } from "./components/ErrorBoundary";

export default function App() {
  const client = useMemo(() => {
    const baseUrl =
      import.meta.env.VITE_FLOWFORM_URL ?? "http://localhost:8000";
    const token = import.meta.env.VITE_FLOWFORM_TOKEN as string | undefined;
    return new FlowFormClient(baseUrl, token);
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<FormList client={client} />} />
          <Route
            path="/forms/:uuid"
            element={<FormRenderer client={client} />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
