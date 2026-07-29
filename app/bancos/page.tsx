import { verificarToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import BancoCard from "./banco-card";

async function loadBancos() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  const dadosToken = verificarToken(token);

  if (!dadosToken) {
    return null;
  }

  const bancos = await prisma.bancoQuestao.findMany({
    where: { professorId: dadosToken.professorId },
    select: {
      id: true,
      nome: true,
      descricao: true,
      questoes: { select: { id: true } },
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return bancos;
}

export default async function BancosPage() {
  const bancos = await loadBancos();

  if (!bancos) {
    redirect("/");
  }

  return (
    <main className="bancos-page">
      <header className="bancos-header">
        <div className="bancos-title">
          <h1>Banco de Questões</h1>
          <p>Veja seus acervos de questões e crie novos bancos para organizar seu conteúdo.</p>
        </div>

        <div className="banco-actions">
          <a className="primary-button" href="/bancos/novo">Novo banco</a>
        </div>
      </header>

      <section className="card-grid">
        {bancos.length === 0 ? (
          <div className="bank-card">
            <h3>Nenhum banco cadastrado</h3>
            <p>Crie um novo banco para começar a cadastrar questões.</p>
          </div>
        ) : (
          bancos.map((banco) => (
            <BancoCard
              key={banco.id}
              id={banco.id}
              nome={banco.nome}
              descricao={banco.descricao}
              questoesCount={banco.questoes.length}
              createdAt={banco.createdAt}
            />
          ))
        )}
      </section>
    </main>
  );
}
