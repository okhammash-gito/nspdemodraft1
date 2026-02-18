
import React from 'react';

interface ResponsiveFormGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
}

export const ResponsiveFormGrid: React.FC<ResponsiveFormGridProps> = ({
  children,
  columns = 2,
  className = ""
}) => {
  const gridClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 lg:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
  }[columns];

  return (
    <div className={`grid ${gridClass} gap-4 w-full max-w-full overflow-hidden ${className}`}>
      {children}
    </div>
  );
};
