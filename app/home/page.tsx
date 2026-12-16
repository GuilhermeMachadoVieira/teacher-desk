import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, GraduationCap, NotebookPen } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/utils/supabase/server";
import { teacherSections } from "../_components/teacher-sections";
import styles from "../_components/teacher-desk.module.css";

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  const [avatar, subjects] = await Promise.all([
    supabase.from("AvatarUsers").select("avatar").eq("user_id", user.id).maybeSingle(),
    supabase.from("Disciplina").select("id").eq("user_id", user.id).limit(1),
  ]);
  const avatarData = avatar.data;
  // A failed lookup is not an empty account.
  const firstSubject = !subjects.error && subjects.data?.length === 0;

  const name = user.user_metadata.name;
  const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeZone: "America/Sao_Paulo" }).format(new Date());
  return <main className={styles.paper}><div className={styles.desk}>
    <div className={styles.heading}>
      <div><p>{date}</p><h1>Mesa de trabalho</h1></div>
      <Link href="/header/perfil" className={styles.profile}>
        {avatarData?.avatar && <Image src={`/assets/Avatar/${avatarData.avatar}.png`} width={36} height={36} alt="" />}
        {name || "Meu perfil"}
      </Link>
    </div>
    {firstSubject ? (
      <section className="td-panel mt-6 space-y-3 p-4 sm:p-5" aria-labelledby="primeira-disciplina">
        <h2 id="primeira-disciplina" className="text-xl font-semibold">Comece por uma disciplina</h2>
        <p className="max-w-prose text-muted-foreground">Cadastre a matéria para organizar seus registros de aula e criar quizzes para a turma.</p>
        <Link href="/header/perfil#disciplinas" className="td-focus inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary/90">
          <GraduationCap className="size-5" aria-hidden /> Cadastrar disciplina
        </Link>
      </section>
    ) : (
      <Link href="/home/plano-aulas" className={styles.diary}>
        <NotebookPen size={30} aria-hidden /><span>Abrir diário de aulas</span><ArrowUpRight size={22} aria-hidden />
      </Link>
    )}
    <div className={styles.sections}>{teacherSections.map(group =>
      <section key={group.title}><h2>{group.title}</h2><ul>
        {group.items.map(({ href, label, detail, icon: Icon }) =>
          <li key={href}><Link href={href} className={styles.item}><Icon size={20} aria-hidden />
            <span><strong>{label}</strong><small>{detail}</small></span><span aria-hidden>→</span>
          </Link></li>)}
      </ul></section>)}</div>
  </div></main>;
}
