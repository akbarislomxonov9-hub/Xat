import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#FF4D8D] text-[#1A0B1F] font-extrabold shadow-[0_10px_30px_-8px_rgba(255,77,141,0.62)] hover:bg-[#FF649C] active:scale-[0.98]',
  secondary:
    'bg-[#25122C] text-[#FFF5F8] font-bold border border-[#FFF5F8]/18 hover:bg-[#2F1738] hover:border-[#FF4D8D]/45 active:scale-[0.98]',
  ghost:
    'bg-transparent text-[#DCC7D4] font-semibold hover:text-[#FFF5F8] hover:bg-[#FFF5F8]/8 active:scale-[0.98]',
};

const sizeClasses: Record<ButtonSize, string> = {
  md: 'min-h-[44px] px-5 py-2.5 text-sm rounded-2xl',
  lg: 'min-h-[54px] px-8 py-3.5 text-base rounded-2xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-[transform,background-color,border-color,color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC857] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0B1F] disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
