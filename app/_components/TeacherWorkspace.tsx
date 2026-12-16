"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, UserRound } from "lucide-react";
import MenuHeader from "./MenuHeader";
import { teacherSections } from "./teacher-sections";
import styles from "./teacher-desk.module.css";

function isCurrent(path: string, href: string) {
  if (href.includes("#")) return false;
  return href === "/home" ? path === href : path === href || path.startsWith(href + "/");
}

export default function TeacherWorkspace({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <div className={styles.workspace}>
      <a className={styles.skip} href="#conteudo-professor">Ir para o conteúdo</a>
      <MenuHeader />
      <div className={styles.workspaceGrid}>
        <aside className={styles.sidebar}>
          <nav aria-label="Módulos do professor" className={styles.sideNav}>
            <Link className={styles.sideLink} href="/home" aria-current={isCurrent(path, "/home") ? "page" : undefined}>
              <House size={17} aria-hidden /> Início
            </Link>
            {teacherSections.map(group => <section key={group.title} className={styles.sideGroup}>
              <h2>{group.title}</h2>
              <ul>{group.items.map(({ href, label, icon: Icon }) =>
                <li key={href}><Link className={styles.sideLink} href={href} aria-current={isCurrent(path, href) ? "page" : undefined}>
                  <Icon size={17} aria-hidden /> {label}
                </Link></li>
              )}</ul>
            </section>)}
            <Link className={styles.sideLink} href="/header/perfil" aria-current={isCurrent(path, "/header/perfil") ? "page" : undefined}>
              <UserRound size={17} aria-hidden /> Perfil
            </Link>
          </nav>
        </aside>
        <div className={styles.workspaceBody} id="conteudo-professor" tabIndex={-1}>{children}</div>
      </div>
      <footer className={styles.workspaceFooter}>TeacherDesk <span>·</span> Área do professor</footer>
    </div>
  );
}
