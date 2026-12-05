import { Link, useParams } from "react-router-dom";
import type { FlowFormClient } from "../lib/flowform";
import FlowFormForm from "./FormRenderer";

export default function RoutedForm({ client }: { client: FlowFormClient }) {
  const { uuid } = useParams<{ uuid: string }>();

  if (!uuid) {
    return <p className="p-8 text-red-600">Missing form UUID in URL.</p>;
  }

  return (
    <FlowFormForm
      client={client}
      formUuid={uuid}
      backTo="/"
      renderLink={({ to, className, children }) => (
        <Link to={to} className={className}>
          {children}
        </Link>
      )}
    />
  );
}
