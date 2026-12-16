"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, NotebookPen } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/app/actions";
import { ThemeToggle } from "./DarkModeToggle";
import { teacherSections } from "./teacher-sections";
import styles from "./teacher-desk.module.css";

export default function MenuHeader() {
  const path = usePathname();
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/home" className={styles.brand} aria-label="TeacherDesk, início">
          <NotebookPen size={23} aria-hidden />TeacherDesk
        </Link>
        <div className={styles.controls}>
          <div className={styles.mobileNav}>
            <DropdownMenu>
              <DropdownMenuTrigger className={styles.trigger}>Menu <ChevronDown size={16} aria-hidden /></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-[70vh] w-56 overflow-y-auto" aria-label="Módulos do professor">
                <DropdownMenuItem asChild><Link href="/home" aria-current={path === "/home" ? "page" : undefined}>Início</Link></DropdownMenuItem>
                {teacherSections.map(group => (
                  <DropdownMenuGroup key={group.title}>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>{group.title}</DropdownMenuLabel>
                    {group.items.map(({ href, label }) =>
                      <DropdownMenuItem key={href} asChild><Link href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>{label}</Link></DropdownMenuItem>
                    )}
                  </DropdownMenuGroup>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href="/header/perfil" aria-current={path === "/header/perfil" ? "page" : undefined}>Perfil</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <ThemeToggle />
          <form action={signOutAction}>
            <button type="submit" className={styles.trigger}>Sair</button>
          </form>
        </div>
      </div>
    </header>
  );
}
