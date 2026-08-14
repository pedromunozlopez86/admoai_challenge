import { notFound } from "next/navigation";

import { ScheduledExportEditor } from "../../../components/scheduled-export-editor";
import { existingExport } from "../../../lib/scheduled-export/seed";

export default async function EditExportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (id !== existingExport.id) {
    notFound();
  }

  return <ScheduledExportEditor mode="edit" initialDraft={existingExport} />;
}
