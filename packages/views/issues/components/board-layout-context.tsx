"use client";

import { createContext, useContext } from "react";

/**
 * How the board lays its columns out. Provided once by BoardView: wide screens
 * scroll the columns sideways; a phone stacks them as full-width sections that
 * collapse by group.
 */
export interface BoardLayoutContextValue {
  stacked: boolean;
}

export const BoardLayoutContext = createContext<BoardLayoutContextValue>({
  stacked: false,
});

export function useBoardLayout() {
  return useContext(BoardLayoutContext);
}
