import * as React from "react";

type ControllableStateProps<T> = {
  value?: T;
  defaultValue: T;
  onChange?: (next: T) => void;
};

export function useControllableState<T>({
  value,
  defaultValue,
  onChange
}: ControllableStateProps<T>) {
  const [uncontrolled, setUncontrolled] = React.useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? (value as T) : uncontrolled;

  const setValue = React.useCallback(
    (next: React.SetStateAction<T>) => {
      const resolved = typeof next === "function" ? (next as (prev: T) => T)(current) : next;
      if (!isControlled) setUncontrolled(resolved);
      onChange?.(resolved);
    },
    [current, isControlled, onChange]
  );

  return [current, setValue] as const;
}

