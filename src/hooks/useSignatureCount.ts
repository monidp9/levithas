import { useEffect, useState } from "react";
import { signatures } from "../lib/signatures";

/** The global Pact signature count, or null until it is known or if it cannot be had. */
export function useSignatureCount(): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void signatures.getCount().then((next) => {
      if (active) setCount(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return count;
}
