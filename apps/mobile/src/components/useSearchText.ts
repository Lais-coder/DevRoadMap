import { useEffect, useState } from 'react';

const SEARCH_DELAY_MS = 300;

/**
 * Texto da busca só depois de uma pausa na digitação, para a lista não mudar
 * a cada letra. O campo continua usando o valor original. Limpar vale na hora.
 */
export function useSearchText(value: string) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(
      () => setSettled(value),
      value.trim() ? SEARCH_DELAY_MS : 0,
    );
    return () => clearTimeout(timeout);
  }, [value]);

  return value.trim() ? settled : '';
}
