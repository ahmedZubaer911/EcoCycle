import { Suspense } from "react";
import AdminOperatorDetails from "./AdminOperatorDetails";

interface AdminOperatorDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function OperatorDetailsContent({
  params,
}: AdminOperatorDetailsPageProps) {
  const { id } = await params;

  return <AdminOperatorDetails operatorId={id} />;
}

export default function AdminOperatorDetailsPage({
  params,
}: AdminOperatorDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-gray-500">Loading operator details...</p>
        </div>
      }
    >
      <OperatorDetailsContent params={params} />
    </Suspense>
  );
}
