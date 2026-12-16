import type { ReactNode } from "react";
import TeacherWorkspace from "../_components/TeacherWorkspace";

export default function HomeLayout({ children }: { children: ReactNode }) {
  return <TeacherWorkspace>{children}</TeacherWorkspace>;
}
