import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const PrimaryButton: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  isLoading,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';

  const variants = {
    primary: 'bg-[#176B4D] text-white hover:bg-[#0E4B38] focus:ring-[#176B4D]/50 shadow-sm',
    secondary: 'bg-[#248F82] text-white hover:bg-[#1f7b70] focus:ring-[#248F82]/50 shadow-sm',
    accent: 'bg-[#E8A93A] text-[#17211D] hover:bg-[#d4962c] focus:ring-[#E8A93A]/50 font-semibold shadow-sm',
    outline: 'border border-[#176B4D] text-[#176B4D] bg-transparent hover:bg-[#176B4D]/5 focus:ring-[#176B4D]/30',
    ghost: 'text-[#66736C] hover:text-[#17211D] hover:bg-black/5 focus:ring-gray-300',
    danger: 'bg-[#C94A4A] text-white hover:bg-[#a83b3b] focus:ring-[#C94A4A]/50 shadow-sm',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-5 py-3.5 gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}
      <span>{children}</span>
    </button>
  );
};

export const SecondaryButton: React.FC<ButtonProps> = (props) => {
  return <PrimaryButton variant="outline" {...props} />;
};
