"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, NotebookPen } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/app/actions";
import { ThemeToggle } from "./DarkModeToggle";
import { teacherSections } from "./teacher-sections";
import styles from "./teacher-desk.module.css";

export default function MenuHeader() {
  const path = usePathname();
  return <header className={styles.header}><nav aria-label="Navegação do professor" className={styles.bar}>
    <Link href="/home" className={styles.brand} aria-label="TeacherDesk, início"><NotebookPen size={24} aria-hidden />TeacherDesk</Link>
    <div className={styles.controls}>
      <DropdownMenu>
        <DropdownMenuTrigger className={styles.trigger}>Navegar <ChevronDown size={16} aria-hidden /></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-h-[70vh] w-56 overflow-y-auto">
          {[{ href: "/home", label: "Início" }, ...teacherSections.flatMap(group => group.items), { href: "/header/perfil", label: "Perfil" }].map(item =>
            <DropdownMenuItem key={item.href} asChild><Link href={item.href} aria-current={path === item.href ? "page" : undefined}>{item.label}</Link></DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ThemeToggle />
      <button className={styles.trigger} onClick={() => signOutAction()}>Sair</button>
    </div>
  </nav></header>;
}
