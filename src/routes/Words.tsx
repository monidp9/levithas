import { Navigate } from "react-router-dom";
import { useStore } from "../hooks/useStore";
import { continueRoute } from "../lib/flow";

/** Entry to Words Master: sends the user to wherever they left off. */
export function Words() {
  const store = useStore();
  return <Navigate to={continueRoute(store)} replace />;
}
