import { useCallback, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { Tabs } from "@/components/ui/Tabs";
import { FounderEditor } from "@/features/admin/FounderEditor";
import { NewsEditor } from "@/features/admin/NewsEditor";
import { useAdminContent } from "@/features/admin/useAdminContent";
import { useUnsavedChangesWarning } from "@/features/admin/useUnsavedChangesWarning";

export function AdminContentScreen({ actorId }: { actorId: string }) {
  const { news, founder, loading, saving, error, reload, savePost, saveFounder } =
    useAdminContent(actorId);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  useUnsavedChangesWarning(hasUnsavedChanges);

  const confirmTabChange = useCallback(
    () => {
      if (!hasUnsavedChanges) return true;
      const discard = window.confirm("Discard unsaved changes?");
      if (discard) setHasUnsavedChanges(false);
      return discard;
    },
    [hasUnsavedChanges],
  );

  if (loading) return <PageSkeleton cards={3} />;
  if (error && !founder) return <ErrorState description={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        eyebrow="Admin area"
        title="Content"
        description="Edit published news posts and the founder profile. Changes are logged."
      />

      {error ? (
        <p role="alert" className="mt-4 rounded-control border border-danger/30 bg-danger/5 p-3 text-caption text-danger-ink">
          {error}
        </p>
      ) : null}

      <div className="mt-6">
        <Tabs
          ariaLabel="Content editors"
          onBeforeChange={confirmTabChange}
          items={[
            {
              id: "news",
              label: "News",
              content: (
                <NewsEditor
                  news={news}
                  saving={saving}
                  onSave={savePost}
                  onDirtyChange={setHasUnsavedChanges}
                />
              ),
            },
            {
              id: "founder",
              label: "Founder",
              content: founder ? (
                <FounderEditor
                  founder={founder}
                  saving={saving}
                  onSave={saveFounder}
                  onDirtyChange={setHasUnsavedChanges}
                />
              ) : (
                <Card>
                  <p className="text-body text-ink-600">The founder profile could not be loaded.</p>
                </Card>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}
