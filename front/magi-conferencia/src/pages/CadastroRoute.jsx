import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import Topbar from "../components/Topbar";

const TOTAL_VAGAS = 74;

export default function CadastroRoute() {
  const [routeName, setRouteName] = useState("");
  const [parkingSpot, setParkingSpot] = useState("");
  const [teamId, setTeamId] = useState("");
  const [times, setTimes] = useState([]);
  const [rotas, setRotas] = useState([]);
  const [resultado, setResultado] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const carregarDados = useCallback(async () => {
    try {
      const [resTimes, resRotas] = await Promise.all([
        api.get("/team/"),
        api.get("/route/"),
      ]);
      setTimes(resTimes.data);
      setRotas(resRotas.data);
      if (resTimes.data[0] && !teamId) {
        setTeamId(String(resTimes.data[0].id));
      }
    } catch (e) {
      console.error("Erro ao carregar dados:", e);
    }
  }, [teamId]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  async function salvar(e) {
    e.preventDefault();
    if (!routeName.trim()) return;

    setResultado(null);
    setCarregando(true);

    try {
      const payload = {
        route_name: routeName.trim(),
        parking_spot: parseInt(parkingSpot, 10) || 0,
        team_id: teamId ? parseInt(teamId, 10) : null,
      };

      const { data } = await api.post("/route/", payload);

      setResultado({
        ok: true,
        mensagem: `Rota "${data.route_name}" criada com ID ${data.id}.`,
      });

      setRouteName("");
      setParkingSpot("");
      carregarDados(); // atualiza a grade de vagas
    } catch (err) {
      setResultado({
        ok: false,
        mensagem: err.response?.data?.detail || "Erro ao cadastrar rota.",
      });
    } finally {
      setCarregando(false);
    }
  }

  // Mapeia vaga -> rota
  const rotaPorVaga = {};
  rotas.forEach((r) => {
    if (r.parking_spot) rotaPorVaga[r.parking_spot] = r;
  });

  return (
    <>
      <Topbar />
      <main className="container">
        {/* Formulário de cadastro */}
        <section className="form-card">
          <h1 className="form-title">CADASTRO DE ROTA</h1>

          <form onSubmit={salvar}>
            <div className="campo">
              <label htmlFor="routeName">Nome da Rota</label>
              <input
                id="routeName"
                type="text"
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
                placeholder="Ex.: A1"
                disabled={carregando}
                autoFocus
              />
            </div>

            <div className="campo">
              <label htmlFor="parkingSpot">Vaga (parking_spot)</label>
              <input
                id="parkingSpot"
                type="number"
                min="1"
                max="74"
                value={parkingSpot}
                onChange={(e) => setParkingSpot(e.target.value)}
                placeholder="1 a 74"
                disabled={carregando}
              />
            </div>

            <div className="campo">
              <label htmlFor="teamId">Time</label>
              <select
                id="teamId"
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                disabled={carregando}
              >
                {times.length === 0 && (
                  <option value="">Nenhum time cadastrado</option>
                )}
                {times.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.teamName} (ID {t.id})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={carregando || times.length === 0}
            >
              {carregando ? "SALVANDO..." : "CADASTRAR ROTA"}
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

        {/* Card com a grade de 74 vagas */}
        <section className="form-card grade-card">
          <h2 className="form-title">MAPA DE VAGAS (74)</h2>

          <div className="grade-vagas">
            {Array.from({ length: TOTAL_VAGAS }, (_, i) => {
              const numero = i + 1;
              const rota = rotaPorVaga[numero];

              return (
                <div
                  key={numero}
                  className={rota ? "vaga vaga-ocupada" : "vaga"}
                  title={
                    rota
                      ? `Vaga ${numero} — ${rota.route_name}`
                      : `Vaga ${numero} — livre`
                  }
                >
                  <span className="vaga-numero">{numero}</span>
                  {rota && <span className="vaga-rota">{rota.route_name}</span>}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}