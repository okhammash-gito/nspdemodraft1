import React from 'react';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

// Project phase configuration matching database enum
const PHASE_CONFIG = {
  initiation: {
    label: 'Initiation',
    color: 'bg-nsp-bright-blue',
    textColor: 'text-white',
    borderColor: 'border-nsp-bright-blue',
  },
  service_plan: {
    label: 'Service Plan',
    color: 'bg-nsp-main-blue',
    textColor: 'text-white',
    borderColor: 'border-nsp-main-blue',
  },
  design_scoping: {
    label: 'Design & Scoping',
    color: 'bg-nsp-green-dark',
    textColor: 'text-white',
    borderColor: 'border-nsp-green-dark',
  },
  prep_construction: {
    label: 'Prep Construction',
    color: 'bg-nsp-yellow',
    textColor: 'text-nsp-gray-dark',
    borderColor: 'border-nsp-yellow',
  },
  construction: {
    label: 'Construction',
    color: 'bg-nsp-dark-blue',
    textColor: 'text-white',
    borderColor: 'border-nsp-dark-blue',
  },
  final_billing: {
    label: 'Final Billing',
    color: 'bg-nsp-green-light',
    textColor: 'text-nsp-gray-dark',
    borderColor: 'border-nsp-green-light',
  },
} as const;

type ProjectPhase = keyof typeof PHASE_CONFIG;

// Button variants following NSP brand guide
interface NspButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const NspButton: React.FC<NspButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  className,
  children,
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-interstate font-medium transition-all duration-250 rounded-md uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variantStyles = {
    primary: 'bg-nsp-main-blue text-white hover:bg-nsp-dark-blue focus:ring-nsp-main-blue shadow-md hover:shadow-lg disabled:bg-gray-300',
    secondary: 'bg-white text-nsp-main-blue border-2 border-nsp-main-blue hover:bg-nsp-light-blue focus:ring-nsp-main-blue disabled:border-gray-300 disabled:text-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-600 shadow-md hover:shadow-lg disabled:bg-gray-300',
  };
  
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-3',
  };
  
  const iconSize = {
    sm: 14,
    md: 16,
    lg: 20,
  };
  
  return (
    <button
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      disabled={disabled}
      {...props}
    >
      {Icon && iconPosition === 'left' && <Icon size={iconSize[size]} />}
      {children}
      {Icon && iconPosition === 'right' && <Icon size={iconSize[size]} />}
    </button>
  );
};

// Card component with optional NSP brand header
interface NspCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  headerColor?: 'blue' | 'green' | 'yellow' | 'gray';
  elevated?: boolean;
  noPadding?: boolean;
}

export const NspCard: React.FC<NspCardProps> = ({
  title,
  headerColor = 'blue',
  elevated = true,
  noPadding = false,
  className,
  children,
  ...props
}) => {
  const headerColors = {
    blue: 'bg-nsp-main-blue text-white',
    green: 'bg-nsp-green-dark text-white',
    yellow: 'bg-nsp-yellow text-nsp-gray-dark',
    gray: 'bg-nsp-gray-light text-nsp-gray-dark',
  };
  
  return (
    <div
      className={cn(
        'bg-white rounded-lg overflow-hidden',
        elevated && 'shadow-lg',
        className
      )}
      {...props}
    >
      {title && (
        <div className={cn('px-6 py-4 font-interstate font-bold uppercase', headerColors[headerColor])}>
          {title}
        </div>
      )}
      <div className={cn(!noPadding && 'p-6')}>
        {children}
      </div>
    </div>
  );
};

// Badge component for general use
interface NspBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'info' | 'success' | 'warning' | 'error' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
}

export const NspBadge: React.FC<NspBadgeProps> = ({
  variant = 'info',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const variantStyles = {
    info: 'bg-nsp-bright-blue text-white',
    success: 'bg-nsp-green-dark text-white',
    warning: 'bg-nsp-yellow text-nsp-gray-dark',
    error: 'bg-red-600 text-white',
    neutral: 'bg-nsp-gray-light text-nsp-gray-dark',
  };
  
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };
  
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-interstate font-medium rounded-full uppercase tracking-wide',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

// Status pill specifically for project phases
interface NspStatusPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  phase: ProjectPhase;
  size?: 'sm' | 'md' | 'lg';
  outlined?: boolean;
}

export const NspStatusPill: React.FC<NspStatusPillProps> = ({
  phase,
  size = 'md',
  outlined = false,
  className,
  ...props
}) => {
  const config = PHASE_CONFIG[phase];
  
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };
  
  const baseStyles = 'inline-flex items-center justify-center font-interstate font-semibold rounded-full uppercase tracking-wide';
  
  const pillStyles = outlined
    ? `bg-white border-2 ${config.borderColor} ${config.textColor.replace('text-white', 'text-nsp-gray-dark')}`
    : `${config.color} ${config.textColor}`;
  
  return (
    <span
      className={cn(
        baseStyles,
        pillStyles,
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {config.label}
    </span>
  );
};

// Alert component following NSP style
interface NspAlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  icon?: LucideIcon;
  title?: string;
}

export const NspAlert: React.FC<NspAlertProps> = ({
  variant = 'info',
  icon: Icon,
  title,
  className,
  children,
  ...props
}) => {
  const variantStyles = {
    info: 'bg-nsp-light-blue border-nsp-bright-blue text-nsp-dark-blue',
    success: 'bg-green-50 border-nsp-green-dark text-nsp-green-dark',
    warning: 'bg-nsp-yellow-light border-nsp-yellow text-nsp-gray-dark',
    error: 'bg-red-50 border-red-600 text-red-900',
  };
  
  return (
    <div
      className={cn(
        'p-4 border-l-4 rounded-r-md',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        {Icon && <Icon className="flex-shrink-0 w-5 h-5 mt-0.5" />}
        <div className="flex-1">
          {title && (
            <h4 className="font-interstate font-bold uppercase text-sm mb-1">
              {title}
            </h4>
          )}
          <div className="font-calibri text-sm">{children}</div>
        </div>
      </div>
    </div>
  );
};

// Table component with NSP styling
interface NspTableProps extends React.HTMLAttributes<HTMLTableElement> {
  striped?: boolean;
  hoverable?: boolean;
}

export const NspTable: React.FC<NspTableProps> = ({
  striped = true,
  hoverable = true,
  className,
  children,
  ...props
}) => {
  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          'w-full font-calibri',
          className
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  );
};

export const NspTableHeader: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...props
}) => (
  <thead
    className={cn('bg-nsp-main-blue text-white', className)}
    {...props}
  >
    {children}
  </thead>
);

export const NspTableBody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({
  className,
  children,
  ...props
}) => (
  <tbody
    className={cn('[&>tr:nth-child(even)]:bg-nsp-light-blue [&>tr]:hover:bg-nsp-email-blue', className)}
    {...props}
  >
    {children}
  </tbody>
);

export const NspTableRow: React.FC<React.HTMLAttributes<HTMLTableRowElement>> = ({
  className,
  children,
  ...props
}) => (
  <tr
    className={cn('border-b border-nsp-gray-light transition-colors', className)}
    {...props}
  >
    {children}
  </tr>
);

export const NspTableCell: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({
  className,
  children,
  ...props
}) => (
  <td
    className={cn('px-4 py-3 text-sm text-nsp-gray-dark', className)}
    {...props}
  >
    {children}
  </td>
);

export const NspTableHeaderCell: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({
  className,
  children,
  ...props
}) => (
  <th
    className={cn('px-4 py-3 text-left font-interstate font-bold uppercase text-xs tracking-wider', className)}
    {...props}
  >
    {children}
  </th>
);

// Export PHASE_CONFIG for external use
export { PHASE_CONFIG, type ProjectPhase };