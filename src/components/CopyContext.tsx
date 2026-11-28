import { createContext, useContext } from 'react';
import { translations } from '../translations';

export const CopyContext = createContext(translations.en);

export function useCopy() {
  return useContext(CopyContext);
}
