interface SectionBadgeProps {
  children: React.ReactNode;
  className?: string;
  center?: boolean;
}

export default function SectionBadge({ children, className = "", center = false }: SectionBadgeProps) {
  return (
    <div className={`badge ${center ? "justify-center" : ""} ${className}`}>
      {children}
    </div>
  );
}
