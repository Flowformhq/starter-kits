import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { FlowFormClient, Form } from "../lib/flowform";

interface FormListProps {
  client: FlowFormClient;
}

export default function FormList({ client }: FormListProps) {
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const res = await client.getForms();
        if (!cancelled) setForms(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [client]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">FlowForm Starter Kit</h1>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          </div>
        )}

        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 p-4 mb-4">
            <p className="text-red-700 text-sm">{error}</p>
            <p className="text-red-500 text-xs mt-1">
              Make sure your FlowForm backend is running at{" "}
              <code className="bg-red-100 px-1 rounded">
                {import.meta.env.VITE_FLOWFORM_URL ?? "http://localhost:8000"}
              </code>
            </p>
          </div>
        )}

        {!loading && !error && forms.length === 0 && (
          <p className="text-gray-500">
            No active forms found. Create one in the FlowForm admin panel.
          </p>
        )}

        <div className="space-y-3">
          {forms.map((form) => (
            <Link
              key={form.uuid}
              to={`/forms/${form.uuid}`}
              className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-5"
            >
              <h2 className="text-lg font-semibold text-gray-900">
                {form.name}
              </h2>
              {form.description && (
                <p className="text-gray-500 text-sm mt-1">
                  {form.description}
                </p>
              )}
              <span className="inline-block mt-2 text-xs text-blue-600 font-medium">
                Fill out form &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
