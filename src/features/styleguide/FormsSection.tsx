import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";

const tabItems = [
  {
    id: "edition",
    label: "Edition",
    content: "Registration opens with the fee, dates, finalist target, and voting window.",
  },
  {
    id: "contestants",
    label: "Contestants",
    content: "Profiles, finalist status, and a shareable voting link.",
  },
  {
    id: "admin",
    label: "Admin",
    content: "Draw, threshold preview, winner announcement, and audit trail.",
  },
];

export function FormsSection() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="space-y-12">
      <section aria-labelledby="forms-inputs">
        <h2 id="forms-inputs" className="text-display-lg">Inputs</h2>
        <div className="mt-6 grid gap-5 rounded-card border border-line bg-white p-6 md:grid-cols-3">
          <Input label="Display name" placeholder="Ada Sample" hint="This is sample helper text." />
          <Input
            label="Phone number"
            placeholder="+234 800 000 0000"
            error="Enter a valid Nigerian phone number."
          />
          <Input
            label="Email"
            type="email"
            value="Disabled field"
            readOnly
            disabled
          />
        </div>
      </section>

      <section aria-labelledby="forms-tabs">
        <h2 id="forms-tabs" className="text-display-lg">Tabs</h2>
        <div className="mt-6 rounded-card border border-line bg-white p-6">
          <Tabs items={tabItems} />
        </div>
      </section>

      <section aria-labelledby="forms-modal">
        <h2 id="forms-modal" className="text-display-lg">Modal</h2>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card border border-line bg-white p-6">
          <Button onClick={() => setModalOpen(true)}>Open dialog</Button>
          <p className="text-body text-ink-600">
            Traps focus, closes on Escape or backdrop click, and restores focus.
          </p>
        </div>
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Confirm winner"
          description="This is a sample confirmation dialog."
          footer={
            <>
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setModalOpen(false)}>Confirm announcement</Button>
            </>
          }
        >
          <p>
            The winner would be added to the Hall of Fame and the edition moved to completed.
            This prototype does not perform that action yet.
          </p>
        </Modal>
      </section>
    </div>
  );
}
