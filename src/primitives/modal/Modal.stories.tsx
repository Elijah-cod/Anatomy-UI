import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { Modal } from "./Modal";

const meta: Meta = {
  title: "Primitives/Modal",
  parameters: {
    layout: "centered"
  }
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => {
    return (
      <Modal.Root>
        <Modal.Trigger
          style={{
            padding: 10,
            borderRadius: 8,
            border: "1px solid #ddd",
            background: "white"
          }}
        >
          Open modal
        </Modal.Trigger>

        <Modal.Portal>
          <Modal.Overlay
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.45)",
              display: "grid",
              placeItems: "center",
              padding: 24
            }}
          >
            <Modal.Content
              style={{
                width: "min(520px, 100%)",
                borderRadius: 12,
                background: "white",
                padding: 16,
                boxShadow: "0 20px 80px rgba(0,0,0,0.3)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <Modal.Title style={{ margin: 0, fontSize: 18 }}>Headless modal</Modal.Title>
                <Modal.Close
                  aria-label="Close"
                  style={{ border: "1px solid #ddd", borderRadius: 8, padding: "4px 8px" }}
                >
                  ×
                </Modal.Close>
              </div>

              <Modal.Description style={{ marginTop: 8, color: "#555" }}>
                Focus is trapped, Escape closes, and focus returns to the trigger.
              </Modal.Description>

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button style={{ padding: "8px 10px" }}>Primary action</button>
                <button style={{ padding: "8px 10px" }}>Secondary action</button>
              </div>
            </Modal.Content>
          </Modal.Overlay>
        </Modal.Portal>
      </Modal.Root>
    );
  }
};

