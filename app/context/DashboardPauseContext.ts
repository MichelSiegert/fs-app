'use client';

import { createContext, useContext } from 'react';

export const DashboardPauseContext = createContext<boolean>(false);

export function useDashboardPaused(): boolean {
  return useContext(DashboardPauseContext);
}
