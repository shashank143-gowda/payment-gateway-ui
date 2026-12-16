// useSlowHint: returns true when something has been running longer than `afterMs`.
// Used to tell the user "still working" on a slow network instead of a silent spinner.
import { useEffect, useState } from 'react';

export function useSlowHint(active, afterMs = 3500) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    setSlow(false);
    if (!active) return undefined;
    const id = setTimeout(() => setSlow(true), afterMs);
    return () => clearTimeout(id);
  }, [active, afterMs]);

  return slow;
}
