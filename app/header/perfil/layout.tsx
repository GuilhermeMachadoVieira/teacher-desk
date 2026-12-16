import type { ReactNode } from "react";
import TeacherWorkspace from "@/app/_components/TeacherWorkspace";

export default function PerfilLayout({ children }: { children: ReactNode }) {
  return <TeacherWorkspace>{children}</TeacherWorkspace>;
}
