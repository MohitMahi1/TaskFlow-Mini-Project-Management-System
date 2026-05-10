import { PackageOpen } from "lucide-react";

const EmptyState = ({ title = "Nothing here yet", description = "" }) => (
  <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
    <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center mb-4">
      <PackageOpen className="h-7 w-7 text-muted-foreground" />
    </div>
    <p className="font-semibold text-foreground">{title}</p>
    {description && <p className="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>}
  </div>
);

export default EmptyState;
