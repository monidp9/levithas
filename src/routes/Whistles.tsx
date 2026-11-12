import { Navigate } from "react-router-dom";
import { useStore } from "../hooks/useStore";
import { continueWhistlesRoute } from "../lib/whistleFlow";

/** Entry to Cheerful Whistles: sends the student to wherever they left off. */
export function Whistles() {
  const store = useStore();
  return <Navigate to={continueWhistlesRoute(store)} replace />;
}
