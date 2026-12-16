import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, NotebookPen } from "lucide-react";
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

  // ✅ Puxar avatar do banco
  const { data: avatarData, error: avatarError } = await supabase
    .from("AvatarUsers")
    .select("avatar")
    .eq("user_id", user.id)
    .single();

  if (avatarError && avatarError.code !== "PGRST116") {
    console.error("Erro ao buscar avatar:", avatarError.message);
  }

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
    <Link href="/home/plano-aulas" className={styles.diary}>
      <NotebookPen size={30} aria-hidden /><span>Abrir diário de aulas</span><ArrowUpRight size={22} aria-hidden />
    </Link>
    <div className={styles.sections}>{teacherSections.map(group =>
      <section key={group.title}><h2>{group.title}</h2><ul>
        {group.items.map(({ href, label, detail, icon: Icon }) =>
          <li key={href}><Link href={href} className={styles.item}><Icon size={20} aria-hidden />
            <span><strong>{label}</strong><small>{detail}</small></span><span aria-hidden>→</span>
          </Link></li>)}
      </ul></section>)}</div>
  </div></main>;
}
