import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  as?: 'h1' | 'h2';
}

const SectionHeading = ({
  eyebrow,
  title,
  children,
  as: Heading = 'h2',
}: SectionHeadingProps) => (
  <header className="mb-8">
    {eyebrow && (
      <p className="mb-2 text-xs tracking-[0.3em] text-bronze uppercase">
        {eyebrow}
      </p>
    )}
    <Heading className="font-display text-4xl leading-tight font-medium sm:text-5xl">
      {title}
    </Heading>
    {children && <div className="mt-3 max-w-2xl text-muted">{children}</div>}
  </header>
);

export default SectionHeading;
