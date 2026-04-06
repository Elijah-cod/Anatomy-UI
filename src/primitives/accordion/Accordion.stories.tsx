import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { Accordion } from "./Accordion";

const meta: Meta = {
  title: "Primitives/Accordion",
  parameters: { layout: "centered" }
};

export default meta;
type Story = StoryObj;

export const Single: Story = {
  render: () => (
    <Accordion.Root style={{ width: 420 }}>
      <Accordion.Item value="one">
        <Accordion.Header>
          <Accordion.Trigger style={{ width: "100%", textAlign: "left", padding: 10 }}>
            What is headless UI?
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content style={{ padding: 10, borderTop: "1px solid #eee" }}>
          Behavior and a11y are provided; you provide the styling.
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item value="two">
        <Accordion.Header>
          <Accordion.Trigger style={{ width: "100%", textAlign: "left", padding: 10 }}>
            Does it support keyboard navigation?
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content style={{ padding: 10, borderTop: "1px solid #eee" }}>
          Yes: Enter/Space toggle, Arrow keys move focus, Home/End jump.
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
};

export const Multiple: Story = {
  render: () => (
    <Accordion.Root type="multiple" style={{ width: 420 }}>
      <Accordion.Item value="a">
        <Accordion.Header>
          <Accordion.Trigger style={{ width: "100%", textAlign: "left", padding: 10 }}>
            Multiple open panels
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content style={{ padding: 10, borderTop: "1px solid #eee" }}>
          In <code>type=&quot;multiple&quot;</code> mode, panels don’t auto-close each other.
        </Accordion.Content>
      </Accordion.Item>

      <Accordion.Item value="b">
        <Accordion.Header>
          <Accordion.Trigger style={{ width: "100%", textAlign: "left", padding: 10 }}>
            Still headless
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content style={{ padding: 10, borderTop: "1px solid #eee" }}>
          You can apply any layout, spacing, and visuals you want.
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  )
};

