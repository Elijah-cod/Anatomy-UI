import * as React from "react";

export function useId(provided?: string) {
  const reactId = React.useId();
  return provided ?? reactId;
}

