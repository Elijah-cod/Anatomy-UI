import * as React from "react";
import { createPortal } from "react-dom";
import { useControllableState } from "../utils/useControllableState";
import { getFocusableElements, isHTMLElement } from "../utils/dom";
import { useId } from "../utils/useId";

type ModalContextValue = {
  open: boolean;
  setOpen: (next: boolean) => void;
  contentId: string;
  titleId: string;
  descriptionId: string;
  closeOnEscape: boolean;
  closeOnOutsideClick: boolean;
  returnFocus: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  triggerRef: React.MutableRefObject<HTMLElement | null>;
};

const ModalContext = React.createContext<ModalContextValue | null>(null);

function useModalContext(componentName: string) {
  const ctx = React.useContext(ModalContext);
  if (!ctx) throw new Error(`${componentName} must be used within Modal.Root`);
  return ctx;
}

export type ModalRootProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  returnFocus?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  id?: string;
  children: React.ReactNode;
};

function ModalRoot({
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  returnFocus = true,
  initialFocusRef,
  id,
  children
}: ModalRootProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });

  const baseId = useId(id);
  const triggerRef = React.useRef<HTMLElement | null>(null);

  const ctx = React.useMemo<ModalContextValue>(
    () => ({
      open: isOpen,
      setOpen: setIsOpen,
      contentId: `${baseId}-content`,
      titleId: `${baseId}-title`,
      descriptionId: `${baseId}-description`,
      closeOnEscape,
      closeOnOutsideClick,
      returnFocus,
      initialFocusRef,
      triggerRef
    }),
    [
      baseId,
      closeOnEscape,
      closeOnOutsideClick,
      initialFocusRef,
      isOpen,
      returnFocus,
      setIsOpen
    ]
  );

  return <ModalContext.Provider value={ctx}>{children}</ModalContext.Provider>;
}

export type ModalTriggerProps = React.ComponentPropsWithoutRef<"button">;

const ModalTrigger = React.forwardRef<HTMLButtonElement, ModalTriggerProps>(function ModalTrigger(
  props,
  forwardedRef
) {
  const ctx = useModalContext("Modal.Trigger");
  const { onClick, ...rest } = props;

  return (
    <button
      {...rest}
      ref={(node) => {
        ctx.triggerRef.current = node;
        if (!forwardedRef) return;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else (forwardedRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
      }}
      type={props.type ?? "button"}
      aria-haspopup="dialog"
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        ctx.setOpen(true);
      }}
    />
  );
});

export type ModalPortalProps = {
  container?: Element | DocumentFragment | null;
  children: React.ReactNode;
};

function ModalPortal({ container, children }: ModalPortalProps) {
  const ctx = useModalContext("Modal.Portal");
  if (!ctx.open) return null;
  const target = container ?? (typeof document !== "undefined" ? document.body : null);
  if (!target) return null;
  return createPortal(children, target);
}

export type ModalOverlayProps = React.ComponentPropsWithoutRef<"div">;

function ModalOverlay(props: ModalOverlayProps) {
  const ctx = useModalContext("Modal.Overlay");
  const { onMouseDown, ...rest } = props;

  return (
    <div
      {...rest}
      data-state={ctx.open ? "open" : "closed"}
      onMouseDown={(e) => {
        onMouseDown?.(e);
        if (e.defaultPrevented) return;
        if (!ctx.closeOnOutsideClick) return;
        if (e.target === e.currentTarget) ctx.setOpen(false);
      }}
    />
  );
}

export type ModalContentProps = React.ComponentPropsWithoutRef<"div"> & {
  trapFocus?: boolean;
};

function ModalContent({ trapFocus = true, onKeyDown, ...rest }: ModalContentProps) {
  const ctx = useModalContext("Modal.Content");
  const ref = React.useRef<HTMLDivElement | null>(null);
  const previouslyFocused = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!ctx.open) return;
    previouslyFocused.current = isHTMLElement(document.activeElement)
      ? document.activeElement
      : null;
  }, [ctx.open]);

  React.useEffect(() => {
    if (!ctx.open) return;
    const node = ref.current;
    if (!node) return;

    const initial =
      ctx.initialFocusRef?.current ??
      getFocusableElements(node)[0] ??
      node;

    queueMicrotask(() => initial.focus());

    return () => {
      if (!ctx.returnFocus) return;
      const target = ctx.triggerRef.current ?? previouslyFocused.current;
      target?.focus?.();
    };
  }, [ctx.initialFocusRef, ctx.open, ctx.returnFocus, ctx.triggerRef]);

  return (
    <div
      {...rest}
      id={ctx.contentId}
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={ctx.titleId}
      aria-describedby={ctx.descriptionId}
      tabIndex={-1}
      data-state={ctx.open ? "open" : "closed"}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;

        if (ctx.closeOnEscape && e.key === "Escape") {
          e.preventDefault();
          ctx.setOpen(false);
          return;
        }

        if (!trapFocus || e.key !== "Tab") return;
        const node = ref.current;
        if (!node) return;
        const focusables = getFocusableElements(node);
        if (focusables.length === 0) {
          e.preventDefault();
          node.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || active === node) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }}
    />
  );
}

export type ModalTitleProps = React.ComponentPropsWithoutRef<"h2">;

function ModalTitle(props: ModalTitleProps) {
  const ctx = useModalContext("Modal.Title");
  return <h2 {...props} id={ctx.titleId} />;
}

export type ModalDescriptionProps = React.ComponentPropsWithoutRef<"p">;

function ModalDescription(props: ModalDescriptionProps) {
  const ctx = useModalContext("Modal.Description");
  return <p {...props} id={ctx.descriptionId} />;
}

export type ModalCloseProps = React.ComponentPropsWithoutRef<"button">;

function ModalClose(props: ModalCloseProps) {
  const ctx = useModalContext("Modal.Close");
  const { onClick, ...rest } = props;
  return (
    <button
      {...rest}
      type={props.type ?? "button"}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        ctx.setOpen(false);
      }}
    />
  );
}

export const Modal = {
  Root: ModalRoot,
  Trigger: ModalTrigger,
  Portal: ModalPortal,
  Overlay: ModalOverlay,
  Content: ModalContent,
  Title: ModalTitle,
  Description: ModalDescription,
  Close: ModalClose
};

