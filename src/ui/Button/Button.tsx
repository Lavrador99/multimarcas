import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'whatsapp' | 'ghost';

interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick'
> {
  onClick?: () => void;
  variant?: ButtonVariant;
  to?: string;
  href?: string;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-cream hover:bg-bronze-dark',
  secondary: 'border border-ink text-ink hover:bg-ink hover:text-cream',
  whatsapp: 'bg-whatsapp text-white hover:brightness-110',
  ghost: 'text-muted hover:text-ink',
};

const Button = ({
  variant = 'primary',
  to,
  href,
  fullWidth,
  className,
  children,
  onClick,
  ...props
}: ButtonProps) => {
  const classes = [
    'inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium tracking-[0.2em] uppercase transition disabled:cursor-not-allowed disabled:opacity-40',
    VARIANT_CLASSES[variant],
    fullWidth && 'w-full',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={classes}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} onClick={onClick} {...props}>
      {children}
    </button>
  );
};

export default Button;
