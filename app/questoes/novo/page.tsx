"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Banco = {
  id: number;
  nome: string;
};

export default function NovaQuestaoPage() {
  const router = useRouter();
  const [bancos, setBancos] = useState<Banco[]>([]);
  const [bancoId, setBancoId] = useState<number>(0);
  const [tipo, setTipo] = useState("DISCURSIVA");
  const [enunciado, setEnunciado] = useState("");
  const [peso, setPeso] = useState(1);
  const [gabarito, setGabarito] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [questaoId, setQuestaoId] = useState<number | null>(null);
  const [modoEdicao, setModoEdicao] = useState(false);

  useEffect(() => {
    async function loadBancos() {
      const params = new URLSearchParams(window.location.search);
      const bancoIdParam = params.get("bancoId");
      const questaoIdParam = params.get("questaoId");

      const response = await fetch("/api/bancos");
      const dados = await response.json();
      const defaultBancoId = bancoIdParam ? Number(bancoIdParam) : dados[0]?.id;

      if (response.ok) {
        setBancos(dados);
        if (defaultBancoId) {
          setBancoId(defaultBancoId);
        }
      }

      if (questaoIdParam) {
        const questaoIdNumber = Number(questaoIdParam);
        setQuestaoId(questaoIdNumber);
        setModoEdicao(true);

        const questaoResponse = await fetch(`/api/questoes?questaoId=${questaoIdNumber}`);
        const questaoDados = await questaoResponse.json();

        if (questaoResponse.ok) {
          setBancoId(questaoDados.bancoId ?? defaultBancoId);
          setTipo(questaoDados.tipo);
          setEnunciado(questaoDados.enunciado);
          setPeso(questaoDados.peso);
          setGabarito(questaoDados.gabarito);
        } else {
          setMensagem(questaoDados.mensagem || "Não foi possível carregar a questão para edição.");
        }
      }
    }

    loadBancos();
  }, []);

  async function salvarQuestao(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensagem("");
    setCarregando(true);

    const response = await fetch("/api/questoes", {
      method: modoEdicao ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questaoId,
        bancoId,
        tipo,
        enunciado,
        peso,
        gabarito,
      }),
    });

    const dados = await response.json();

    if (!response.ok) {
      setMensagem(dados.mensagem || (modoEdicao ? "Não foi possível atualizar a questão." : "Não foi possível criar a questão."));
      setCarregando(false);
      return;
    }

    router.push(`/bancos/${bancoId}`);
  }

  return (
    <main className="bancos-page">
      <header className="bancos-header">
        <div className="bancos-title">
          <h1>{modoEdicao ? "Editar Questão" : "Nova Questão"}</h1>
          <p>{modoEdicao ? "Atualize os dados da questão selecionada." : "Cadastre uma questão para o banco selecionado."}</p>
        </div>
      </header>

      <section className="form-card">
        <h3>Dados da questão</h3>
        <form onSubmit={salvarQuestao}>
          <div className="form-field">
            <label htmlFor="banco">Banco de destino</label>
            <select
              id="banco"
              value={bancoId}
              onChange={(event) => setBancoId(Number(event.target.value))}
            >
              {bancos.map((banco) => (
                <option key={banco.id} value={banco.id}>
                  {banco.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="tipo">Tipo de questão</label>
            <select id="tipo" value={tipo} onChange={(event) => setTipo(event.target.value)}>
              <option value="DISCURSIVA">Discursiva</option>
              <option value="MULTIPLA_ESCOLHA">Múltipla escolha</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="enunciado">Enunciado</label>
            <textarea
              id="enunciado"
              value={enunciado}
              onChange={(event) => setEnunciado(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="peso">Peso</label>
            <input
              id="peso"
              type="number"
              min={1}
              value={peso}
              onChange={(event) => setPeso(Number(event.target.value))}
            />
          </div>

          <div className="form-field">
            <label htmlFor="gabarito">Gabarito</label>
            <textarea
              id="gabarito"
              value={gabarito}
              onChange={(event) => setGabarito(event.target.value)}
            />
          </div>

          {mensagem && <p className="error-text">{mensagem}</p>}

          <div className="submit-area">
            <button className="primary-button" disabled={carregando} type="submit">
              {carregando ? "Salvando..." : modoEdicao ? "Salvar alterações" : "Criar questão"}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => router.back()}
              disabled={carregando}
            >
              Cancelar
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
