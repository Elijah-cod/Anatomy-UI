import * as React from "react";
import { useControllableState } from "../utils/useControllableState";
import { useId } from "../utils/useId";

type AccordionType = "single" | "multiple";

type AccordionContextValue = {
  type: AccordionType;
  openValues: string[];
  setOpenValues: React.Dispatch<React.SetStateAction<string[]>>;
  baseId: string;
  rootRef: React.RefObject<HTMLDivElement | null>;
};

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

function useAccordionContext(componentName: string) {
  const ctx = React.useContext(AccordionContext);
  if (!ctx) throw new Error(`${componentName} must be used within Accordion.Root`);
  return ctx;
}

type AccordionItemContextValue = {
  value: string;
  triggerId: string;
  contentId: string;
  open: boolean;
  toggle: () => void;
};

const AccordionItemContext = React.createContext<AccordionItemContextValue | null>(null);

function useAccordionItemContext(componentName: string) {
  const ctx = React.useContext(AccordionItemContext);
  if (!ctx) throw new Error(`${componentName} must be used within Accordion.Item`);
  return ctx;
}

export type AccordionRootProps =
  | ({
      type?: "single";
      value?: string | null;
      defaultValue?: string | null;
      onValueChange?: (value: string | null) => void;
      id?: string;
      children: React.ReactNode;
    } & Omit<React.ComponentPropsWithoutRef<"div">, "children">)
  | ({
      type: "multiple";
      value?: string[];
      defaultValue?: string[];
      onValueChange?: (value: string[]) => void;
      id?: string;
      children: React.ReactNode;
    } & Omit<React.ComponentPropsWithoutRef<"div">, "children">);

function AccordionRoot(props: AccordionRootProps) {
  const baseId = useId(props.id);
  const type: AccordionType = props.type ?? "single";
  const isMultiple = props.type === "multiple";
  const { children, ...divProps } = props as any;
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const controlledValue: string[] | undefined = isMultiple
    ? (props as Extract<AccordionRootProps, { type: "multiple" }>).value
    : (() => {
        const p = props as Extract<AccordionRootProps, { type?: "single" }>;
        if (p.value === undefined) return undefined;
        if (p.value === null) return [];
        return [p.value];
      })();

  const uncontrolledDefault: string[] = isMultiple
    ? (props as Extract<AccordionRootProps, { type: "multiple" }>).defaultValue ?? []
    : (() => {
        const p = props as Extract<AccordionRootProps, { type?: "single" }>;
        if (p.defaultValue == null) return [];
        return [p.defaultValue];
      })();

  const [openValues, setOpenValues] = useControllableState<string[]>({
    value: controlledValue,
    defaultValue: uncontrolledDefault,
    onChange: (next) => {
      if (type === "single") (props as any).onValueChange?.(next[0] ?? null);
      else (props as any).onValueChange?.(next);
    }
  });

  const ctx = React.useMemo<AccordionContextValue>(
    () => ({
      type,
      openValues,
      setOpenValues,
      baseId,
      rootRef
    }),
    [baseId, openValues, setOpenValues, type]
  );

  return (
    <AccordionContext.Provider value={ctx}>
      <div {...divProps} ref={rootRef} data-anatomy-accordion-root="true">
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export type AccordionItemProps = {
  value: string;
  children: React.ReactNode;
};

function AccordionItem({ value, children }: AccordionItemProps) {
  const ctx = useAccordionContext("Accordion.Item");
  const open = ctx.openValues.includes(value);
  const triggerId = `${ctx.baseId}-trigger-${value}`;
  const contentId = `${ctx.baseId}-content-${value}`;

  const toggle = React.useCallback(() => {
    ctx.setOpenValues((prev) => {
      const isOpen = prev.includes(value);
      if (ctx.type === "single") return isOpen ? [] : [value];
      return isOpen ? prev.filter((v) => v !== value) : [...prev, value];
    });
  }, [ctx, value]);

  const itemCtx = React.useMemo<AccordionItemContextValue>(
    () => ({ value, triggerId, contentId, open, toggle }),
    [contentId, open, toggle, triggerId, value]
  );

  return <AccordionItemContext.Provider value={itemCtx}>{children}</AccordionItemContext.Provider>;
}

export type AccordionHeaderProps = React.ComponentPropsWithoutRef<"h3">;

function AccordionHeader(props: AccordionHeaderProps) {
  return <h3 {...props} />;
}

export type AccordionTriggerProps = React.ComponentPropsWithoutRef<"button">;

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger(props, forwardedRef) {
    const item = useAccordionItemContext("Accordion.Trigger");
    const accordion = useAccordionContext("Accordion.Trigger");
    const { onClick, ...rest } = props;

    return (
      <button
        {...rest}
        ref={forwardedRef}
        type={props.type ?? "button"}
        id={item.triggerId}
        aria-expanded={item.open}
        aria-controls={item.contentId}
        data-anatomy-accordion-trigger="true"
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          item.toggle();
        }}
        onKeyDown={(e) => {
          props.onKeyDown?.(e);
          if (e.defaultPrevented) return;

          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            item.toggle();
            return;
          }

          const root = accordion.rootRef.current;
          if (!root) return;
          const triggers = Array.from(
            root.querySelectorAll<HTMLButtonElement>(
              'button[data-anatomy-accordion-trigger="true"]'
            )
          ).filter((btn) => !btn.disabled);

          if (triggers.length === 0) return;
          const currentIndex = triggers.indexOf(e.currentTarget);
          if (currentIndex === -1) return;

          const focusAt = (idx: number) => {
            triggers[((idx % triggers.length) + triggers.length) % triggers.length]?.focus();
          };

          if (e.key === "ArrowDown") {
            e.preventDefault();
            focusAt(currentIndex + 1);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            focusAt(currentIndex - 1);
          } else if (e.key === "Home") {
            e.preventDefault();
            focusAt(0);
          } else if (e.key === "End") {
            e.preventDefault();
            focusAt(triggers.length - 1);
          }
        }}
      />
    );
  }
);

export type AccordionContentProps = React.ComponentPropsWithoutRef<"div"> & {
  forceMount?: boolean;
};

function AccordionContent({ forceMount = false, hidden, ...rest }: AccordionContentProps) {
  const item = useAccordionItemContext("Accordion.Content");
  const shouldRender = forceMount || item.open;
  if (!shouldRender) return null;

  return (
    <div
      {...rest}
      id={item.contentId}
      role="region"
      aria-labelledby={item.triggerId}
      data-state={item.open ? "open" : "closed"}
      hidden={hidden ?? !item.open}
    />
  );
}

export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Content: AccordionContent
};

