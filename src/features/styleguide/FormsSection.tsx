import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { Textarea } from "@/components/ui/Textarea";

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
    content: "Draw, threshold preview, winner appointment, and audit trail.",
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
          <Select label="Voting mode" hint="Shown with a hint." defaultValue="per_edition">
            <option value="per_edition">One vote per phone per edition</option>
            <option value="per_contestant">One vote per phone per contestant</option>
          </Select>
          <Textarea
            label="Reason"
            placeholder="At least 10 characters"
            error="Provide a reason of at least 10 characters."
          />
          <Textarea
            label="Disabled textarea"
            value="Read-only sample"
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
          title="Confirm winner appointment"
          description="This is a sample confirmation dialog."
          footer={
            <>
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setModalOpen(false)}>Confirm appointment</Button>
            </>
          }
        >
          <p>
            Confirm moves the finalist into the Hall of Fame, sets her registration to winner,
            and completes the edition. The real admin action lives on the winner&apos;s
            registration.
          </p>
        </Modal>
      </section>
    </div>
  );
}
