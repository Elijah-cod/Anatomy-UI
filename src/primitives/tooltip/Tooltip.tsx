import * as React from "react";
import { createPortal } from "react-dom";
import { useControllableState } from "../utils/useControllableState";
import { useId } from "../utils/useId";

type Placement = "top" | "bottom" | "left" | "right";

type TooltipContextValue = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  contentId: string;
  placement: Placement;
  offset: number;
  openDelayMs: number;
  closeDelayMs: number;
  collisionPadding: number;
  triggerRef: React.MutableRefObject<HTMLElement | null>;
  contentRef: React.MutableRefObject<HTMLElement | null>;
  scheduleOpen: () => void;
  scheduleClose: () => void;
  cancelTimers: () => void;
  position: { top: number; left: number } | null;
  setPosition: (pos: { top: number; left: number } | null) => void;
};

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

function useTooltipContext(componentName: string) {
  const ctx = React.useContext(TooltipContext);
  if (!ctx) throw new Error(`${componentName} must be used within Tooltip.Root`);
  return ctx;
}

export type TooltipRootProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelayMs?: number;
  closeDelayMs?: number;
  placement?: Placement;
  offset?: number;
  collisionPadding?: number;
  id?: string;
  children: React.ReactNode;
};

function computePosition(args: {
  triggerRect: DOMRect;
  contentRect: DOMRect;
  placement: Placement;
  offset: number;
}) {
  const { triggerRect, contentRect, placement, offset } = args;

  const centerX = triggerRect.left + triggerRect.width / 2;
  const centerY = triggerRect.top + triggerRect.height / 2;

  if (placement === "top") {
    return { left: centerX - contentRect.width / 2, top: triggerRect.top - contentRect.height - offset };
  }
  if (placement === "bottom") {
    return { left: centerX - contentRect.width / 2, top: triggerRect.bottom + offset };
  }
  if (placement === "left") {
    return { left: triggerRect.left - contentRect.width - offset, top: centerY - contentRect.height / 2 };
  }
  return { left: triggerRect.right + offset, top: centerY - contentRect.height / 2 };
}

function flipPlacement(p: Placement): Placement {
  if (p === "top") return "bottom";
  if (p === "bottom") return "top";
  if (p === "left") return "right";
  return "left";
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function TooltipRoot({
  open,
  defaultOpen = false,
  onOpenChange,
  openDelayMs = 300,
  closeDelayMs = 100,
  placement = "top",
  offset = 8,
  collisionPadding = 8,
  id,
  children
}: TooltipRootProps) {
  const [isOpen, setIsOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange
  });

  const baseId = useId(id);
  const contentId = `${baseId}-content`;

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLElement | null>(null);
  const [position, setPosition] = React.useState<{ top: number; left: number } | null>(null);

  const openTimer = React.useRef<number | null>(null);
  const closeTimer = React.useRef<number | null>(null);

  const cancelTimers = React.useCallback(() => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const scheduleOpen = React.useCallback(() => {
    cancelTimers();
    openTimer.current = window.setTimeout(() => setIsOpen(true), openDelayMs);
  }, [cancelTimers, openDelayMs, setIsOpen]);

  const scheduleClose = React.useCallback(() => {
    cancelTimers();
    closeTimer.current = window.setTimeout(() => setIsOpen(false), closeDelayMs);
  }, [cancelTimers, closeDelayMs, setIsOpen]);

  React.useLayoutEffect(() => {
    if (!isOpen) {
      setPosition(null);
      return;
    }
    const trigger = triggerRef.current;
    const content = contentRef.current;
    if (!trigger || !content) return;

    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();

    const tryPlacement = (p: Placement) => computePosition({ triggerRect, contentRect, placement: p, offset });

    let usedPlacement = placement;
    let pos = tryPlacement(usedPlacement);

    const overflows = (candidate: { top: number; left: number }) => {
      const left = candidate.left;
      const top = candidate.top;
      const right = left + contentRect.width;
      const bottom = top + contentRect.height;
      return (
        left < collisionPadding ||
        top < collisionPadding ||
        right > viewportW - collisionPadding ||
        bottom > viewportH - collisionPadding
      );
    };

    if (overflows(pos)) {
      const flipped = flipPlacement(usedPlacement);
      const flippedPos = tryPlacement(flipped);
      if (!overflows(flippedPos)) {
        usedPlacement = flipped;
        pos = flippedPos;
      }
    }

    const clamped = {
      left: clamp(pos.left, collisionPadding, viewportW - collisionPadding - contentRect.width),
      top: clamp(pos.top, collisionPadding, viewportH - collisionPadding - contentRect.height)
    };

    setPosition({ left: clamped.left, top: clamped.top });
  }, [collisionPadding, isOpen, offset, placement]);

  React.useEffect(() => cancelTimers, [cancelTimers]);

  const ctx = React.useMemo<TooltipContextValue>(
    () => ({
      open: isOpen,
      setOpen: setIsOpen,
      contentId,
      placement,
      offset,
      openDelayMs,
      closeDelayMs,
      collisionPadding,
      triggerRef,
      contentRef,
      scheduleOpen,
      scheduleClose,
      cancelTimers,
      position,
      setPosition
    }),
    [
      cancelTimers,
      closeDelayMs,
      collisionPadding,
      contentId,
      isOpen,
      offset,
      openDelayMs,
      placement,
      scheduleClose,
      scheduleOpen,
      setIsOpen,
      position
    ]
  );

  return <TooltipContext.Provider value={ctx}>{children}</TooltipContext.Provider>;
}

export type TooltipTriggerProps = React.ComponentPropsWithoutRef<"span"> & {
  asChild?: boolean;
};

const TooltipTrigger = React.forwardRef<HTMLElement, TooltipTriggerProps>(function TooltipTrigger(
  props,
  forwardedRef
) {
  const ctx = useTooltipContext("Tooltip.Trigger");
  const { asChild, onPointerEnter, onPointerLeave, onFocus, onBlur, ...rest } = props;

  const attachRef = (node: HTMLElement | null) => {
    ctx.triggerRef.current = node;
    if (!forwardedRef) return;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = node;
  };

  const triggerProps = {
    ...rest,
    ref: attachRef,
    "data-state": ctx.open ? "open" : "closed",
    "aria-describedby": ctx.open ? ctx.contentId : undefined,
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      onPointerEnter?.(e as any);
      if (e.defaultPrevented) return;
      ctx.scheduleOpen();
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      onPointerLeave?.(e as any);
      if (e.defaultPrevented) return;
      ctx.scheduleClose();
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      onFocus?.(e as any);
      if (e.defaultPrevented) return;
      ctx.cancelTimers();
      ctx.setOpen(true);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      onBlur?.(e as any);
      if (e.defaultPrevented) return;
      ctx.scheduleClose();
    }
  };

  if (asChild) {
    const child = React.Children.only(props.children) as React.ReactElement;
    return React.cloneElement(child, triggerProps as any);
  }

  return (
    <span tabIndex={0} {...(triggerProps as any)}>
      {props.children}
    </span>
  );
});

export type TooltipPortalProps = {
  container?: Element | DocumentFragment | null;
  children: React.ReactNode;
};

function TooltipPortal({ container, children }: TooltipPortalProps) {
  const ctx = useTooltipContext("Tooltip.Portal");
  if (!ctx.open) return null;
  const target = container ?? (typeof document !== "undefined" ? document.body : null);
  if (!target) return null;
  return createPortal(children, target);
}

export type TooltipContentProps = React.ComponentPropsWithoutRef<"div"> & {
  forceMount?: boolean;
};

const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent(
  props,
  forwardedRef
) {
  const ctx = useTooltipContext("Tooltip.Content");
  const { forceMount = false, style, onPointerEnter, onPointerLeave, ...rest } = props;

  const shouldRender = forceMount || ctx.open;
  if (!shouldRender) return null;

  const attachRef = (node: HTMLDivElement | null) => {
    ctx.contentRef.current = node;
    if (!forwardedRef) return;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else forwardedRef.current = node;
  };

  return (
    <div
      {...rest}
      id={ctx.contentId}
      ref={attachRef}
      role="tooltip"
      data-state={ctx.open ? "open" : "closed"}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.defaultPrevented) return;
        ctx.cancelTimers();
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (e.defaultPrevented) return;
        ctx.scheduleClose();
      }}
      style={{
        position: "fixed",
        top: ctx.position?.top ?? -9999,
        left: ctx.position?.left ?? -9999,
        ...style
      }}
    />
  );
});

export const Tooltip = {
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Content: TooltipContent
};

