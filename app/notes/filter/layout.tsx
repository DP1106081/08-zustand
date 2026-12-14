import type { ReactNode } from 'react';
import css from './LayoutNotes.module.css';

interface FilterLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export default function FilterLayout({ sidebar, children }: FilterLayoutProps) {
  return (
    <section className={css.container}>
      <aside className={css.sidebar}>{sidebar}</aside>
      <div className={css.notesWrapper}>{children}</div>
    </section>
  );
}
