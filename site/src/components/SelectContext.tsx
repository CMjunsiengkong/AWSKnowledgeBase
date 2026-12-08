import { createContext, useContext } from 'react';

export const SelectContext = createContext<(id: string | null, variant?: string) => void>(() => {});
export const useSelect = () => useContext(SelectContext);
