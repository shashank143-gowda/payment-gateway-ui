// useFocusOnMount: move keyboard/screen-reader focus to an element when it appears.
// We focus the heading of each status screen so the user never "loses their place".
import { useEffect, useRef } from 'react';

export function useFocusOnMount(dependency) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
  }, [dependency]);
  return ref;
}
