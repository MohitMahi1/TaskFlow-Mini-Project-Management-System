const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
  medium: { label: "Medium", className: "bg-accent text-accent-foreground" },
  high: { label: "High", className: "bg-warning/15 text-warning" },
  urgent: { label: "Urgent", className: "bg-destructive/15 text-destructive" },
};

const PriorityBadge = ({ priority }) => {
  const config = priorityConfig[priority] || priorityConfig.medium;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
};

export default PriorityBadge;
