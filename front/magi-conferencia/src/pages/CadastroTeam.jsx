import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import Topbar from "../components/Topbar";

export default function CadastroTeam() {
  const [teamName, setTeamName] = useState("");
  const [times, setTimes] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const carregarTimes = useCallback(async () => {
    try {
      const { data } = await api.get("/team/");
      setTimes(data);
    } catch (e) {
      console.error("Erro ao carregar times:", e);
    }
  }, []);

  useEffect(() => {
    carregarTimes();
  }, [carregarTimes]);

  async function salvar(e) {
    e.preventDefault();
    if (!teamName.trim()) return;

    setResultado(null);
    setCarregando(true);

    try {
      const { data } = await api.post("/team/", {
        teamName: teamName.trim(),
      });
      setResultado({
        ok: true,
        mensagem: `Time "${data.teamName}" criado com ID ${data.id}.`,
      });
      setTeamName("");
      carregarTimes(); // atualiza a lista
    } catch (err) {
      setResultado({
        ok: false,
        mensagem: err.response?.data?.detail || "Erro ao cadastrar time.",
      });
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      <Topbar />
      <main className="container">
        <section className="form-card">
          <h1 className="form-title">CADASTRO DE TIME</h1>

          <form onSubmit={salvar}>
            <div className="campo">
              <label htmlFor="teamName">Nome do Time</label>
              <input
                id="teamName"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Ex.: Time A"
                disabled={carregando}
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={carregando}
            >
              {carregando ? "SALVANDO..." : "CADASTRAR TIME"}
            </button>
          </form>

          {resultado?.ok && (
            <div className="alert-success">
              <div className="alert-header">
                <span className="check-icon">✓</span>
                <strong>{resultado.mensagem}</strong>
              </div>
            </div>
          )}

          {resultado && !resultado.ok && (
            <div className="alert-error">⚠ {resultado.mensagem}</div>
          )}
        </section>

        {/* Card com a lista de times cadastrados */}
        <section className="form-card lista-card">
          <h2 className="form-title">TIMES CADASTRADOS ({times.length})</h2>

          {times.length === 0 ? (
            <p className="lista-vazia">Nenhum time cadastrado ainda.</p>
          ) : (
            <ul className="lista-times">
              {times.map((t) => (
                <li key={t.id}>
                  <span className="dot"></span>
                  <strong>{t.teamName}</strong>
                  <span className="lista-id">ID {t.id}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}