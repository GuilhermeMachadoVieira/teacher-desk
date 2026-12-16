import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, NotebookPen } from "lucide-react";
import styles from "./teacher-desk.module.css";

export default function AccessFrame({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.access}>
      <div className={styles.accessLine}>
        <Link href="/" className={styles.brand}><NotebookPen size={22} aria-hidden />TeacherDesk</Link>
        <Link href="/" className={styles.accessBack}><ArrowLeft size={16} aria-hidden /> Página inicial</Link>
      </div>
      <section className={styles.accessPanel} aria-labelledby="titulo-acesso">
        <header className={styles.accessHeading}>
          <h1 id="titulo-acesso">{title}</h1>
          <p>{description}</p>
        </header>
        {children}
      </section>
    </main>
  );
}
