import { ScheduledExportEditor } from "../../components/scheduled-export-editor";
import { emptyDraft } from "../../lib/scheduled-export/seed";

export default function CreateExportPage() {
  return <ScheduledExportEditor mode="create" initialDraft={emptyDraft} />;
}
