import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { Tooltip } from "./Tooltip";

const meta: Meta = {
  title: "Primitives/Tooltip",
  parameters: { layout: "centered" }
};

export default meta;
type Story = StoryObj;

export const Playground: Story = {
  render: () => (
    <div style={{ padding: 80 }}>
      <Tooltip.Root openDelayMs={300} closeDelayMs={200} placement="top">
        <Tooltip.Trigger
          style={{
            display: "inline-block",
            padding: "8px 10px",
            borderRadius: 8,
            border: "1px solid #ddd",
            background: "white"
          }}
        >
          Hover or focus me
        </Tooltip.Trigger>

        <Tooltip.Portal>
          <Tooltip.Content
            style={{
              padding: "6px 8px",
              borderRadius: 8,
              background: "black",
              color: "white",
              fontSize: 12
            }}
          >
            Tooltip content
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </div>
  )
};

