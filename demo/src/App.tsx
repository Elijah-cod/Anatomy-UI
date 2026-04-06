import * as React from "react";
import { Accordion, Modal, Tooltip } from "anatomy-ui";

function Section({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card">
      <div className="card-header">
        <h2 className="h2">{title}</h2>
      </div>
      <div className="card-body">{children}</div>
    </section>
  );
}

export function App() {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <div className="page">
      <header className="hero">
        <div>
          <h1 className="h1">Anatomy UI</h1>
          <p className="muted">
            Headless primitives (behavior + a11y), skinned by the consumer.
          </p>
        </div>
        <div className="row">
          <a className="button" href="#" onClick={(e) => e.preventDefault()}>
            Docs (Storybook)
          </a>
          <a className="button secondary" href="#" onClick={(e) => e.preventDefault()}>
            GitHub
          </a>
        </div>
      </header>

      <main className="grid">
        <Section title="Modal (portal + focus trap)">
          <Modal.Root initialFocusRef={inputRef}>
            <Modal.Trigger className="button">Open modal</Modal.Trigger>

            <Modal.Portal>
              <Modal.Overlay className="overlay">
                <Modal.Content className="modal">
                  <div className="row space-between">
                    <Modal.Title className="h3">Headless modal</Modal.Title>
                    <Modal.Close className="icon-button" aria-label="Close">
                      ×
                    </Modal.Close>
                  </div>
                  <Modal.Description className="muted">
                    Try Tab/Shift+Tab, Escape, and clicking the overlay.
                  </Modal.Description>

                  <div className="stack">
                    <label className="label">
                      Example input (initial focus)
                      <input ref={inputRef} className="input" placeholder="Type here…" />
                    </label>
                    <div className="row">
                      <button className="button">Primary</button>
                      <button className="button secondary">Secondary</button>
                    </div>
                  </div>
                </Modal.Content>
              </Modal.Overlay>
            </Modal.Portal>
          </Modal.Root>
        </Section>

        <Section title="Accordion (keyboard navigation)">
          <Accordion.Root className="accordion" type="single">
            <Accordion.Item value="one">
              <Accordion.Header className="accordion-header">
                <Accordion.Trigger className="accordion-trigger">
                  What does “headless” mean?
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="accordion-content">
                It means the primitive provides behavior + accessibility, while you provide styling.
              </Accordion.Content>
            </Accordion.Item>

            <Accordion.Item value="two">
              <Accordion.Header className="accordion-header">
                <Accordion.Trigger className="accordion-trigger">
                  What keyboard support is included?
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="accordion-content">
                Enter/Space toggles. Arrow keys move focus. Home/End jump.
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </Section>

        <Section title="Tooltip (hover + focus, delayed)">
          <div className="row">
            <Tooltip.Root placement="top" openDelayMs={300} closeDelayMs={200}>
              <Tooltip.Trigger className="pill">Hover me</Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="tooltip">Hello from a tooltip</Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>

            <Tooltip.Root placement="right" openDelayMs={300} closeDelayMs={200}>
              <Tooltip.Trigger className="pill">Focus me</Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content className="tooltip">Also opens on focus</Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </div>
        </Section>
      </main>

      <footer className="footer muted">
        Built with React + TypeScript. Deployed on Vercel.
      </footer>
    </div>
  );
}

