import { Loader2 } from "lucide-react";

const LoadingSpinner = ({ className = "" }) => (
  <Loader2 className={`h-6 w-6 animate-spin text-primary ${className}`} />
);

export default LoadingSpinner;
