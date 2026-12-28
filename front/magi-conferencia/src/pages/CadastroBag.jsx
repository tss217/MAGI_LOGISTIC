import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import Topbar from "../components/Topbar";

export default function CadastroBag() {
  const [rotas, setRotas] = useState([]);
  const [bags, setBags] = useState([]);
  const [routeId, setRouteId] = useState("");
  const [entrada, setEntrada] = useState("");
  const [resultado, setResultado] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const carregarDados = useCallback(async () => {
    try {
      const [resRotas, resBags] = await Promise.all([
        api.get("/route/"),
        api.get("/bag/"),
      ]);
      setRotas(resRotas.data);
      setBags(resBags.data);
      if (resRotas.data[0] && !routeId) {
        setRouteId(String(resRotas.data[0].id));
      }
    } catch (e) {
      console.error("Erro ao carregar dados:", e);
    }
  }, [routeId]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  function parseNumeros(texto) {
    return [
      ...new Set(
        texto
          .split(/[\s,;]+/)
          .map((v) => parseInt(v.trim(), 10))
          .filter((n) => !isNaN(n) && n > 0)
      ),
    ].sort((a, b) => a - b);
  }

  async function salvar(e) {
    e.preventDefault();
    setResultado(null);

    if (!routeId) {
      setResultado({ ok: false, mensagem: "Selecione uma rota." });
      return;
    }

    const numeros = parseNumeros(entrada);

    if (numeros.length === 0) {
      setResultado({
        ok: false,
        mensagem: "Digite pelo menos um número de saca válido (ex.: 1, 2, 42).",
      });
      return;
    }

    if (numeros.length > 500) {
      setResultado({
        ok: false,
        mensagem: `Muitos números (${numeros.length}). Máximo: 500 por vez.`,
      });
      return;
    }

    const novaLista = numeros.map((n) => ({
      numberBag: n,
      route_id: parseInt(routeId, 10),
    }));

    setCarregando(true);
    try {
      const { data } = await api.post("/bag/", novaLista);
      setResultado({
        ok: true,
        mensagem: `${data.length} saca(s) cadastrada(s): ${numeros.join(", ")}`,
      });
      setEntrada("");
      carregarDados(); // atualiza o card de rotas/bags
    } catch (err) {
      setResultado({
        ok: false,
        mensagem:
          err.response?.data?.detail ||
          "Erro ao cadastrar sacas. Verifique se algum número já existe.",
      });
    } finally {
      setCarregando(false);
    }
  }

  // Agrupa bags por route_id
  const bagsPorRota = {};
  bags.forEach((b) => {
    if (!bagsPorRota[b.route_id]) bagsPorRota[b.route_id] = [];
    bagsPorRota[b.route_id].push(b);
  });

  const numerosPreview = parseNumeros(entrada);

  return (
    <>
      <Topbar />
      <main className="container">

        {/* Formulário de cadastro */}
        <section className="form-card">
          <h1 className="form-title">CADASTRO DE BAGS</h1>

          <form onSubmit={salvar}>
            <div className="campo">
              <label htmlFor="routeId">Rota</label>
              <select
                id="routeId"
                value={routeId}
                onChange={(e) => setRouteId(e.target.value)}
                disabled={carregando}
              >
                {rotas.length === 0 && (
                  <option value="">Nenhuma rota cadastrada</option>
                )}
                {rotas.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.route_name} (Vaga {r.parking_spot}) — ID {r.id}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="lista">
                Números das sacas (separados por vírgula ou espaço)
              </label>
              <textarea
                id="lista"
                className="input-lista"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                placeholder="Ex.: 1,2,4,5,6,7,8,122,125,5432"
                rows={4}
                disabled={carregando}
              />
            </div>

            {numerosPreview.length > 0 && (
              <p className="preview-lista">
                {numerosPreview.length} saca(s) detectada(s):{" "}
                <strong>
                  {numerosPreview.slice(0, 15).join(", ")}
                  {numerosPreview.length > 15 ? " ..." : ""}
                </strong>
              </p>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={carregando || rotas.length === 0}
            >
              {carregando
                ? "SALVANDO..."
                : `CADASTRAR ${numerosPreview.length || ""} BAG(S)`}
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

        {/* Card com rotas e suas bags */}
        <section className="form-card bags-card">
          <h2 className="form-title">
            ROTAS E BAGS ({bags.length} sacas cadastradas)
          </h2>

          {rotas.length === 0 && (
            <p className="lista-vazia">Nenhuma rota cadastrada ainda.</p>
          )}

          {rotas.map((rota) => {
            const bagsDaRota = bagsPorRota[rota.id] || [];
            const bipadas = bagsDaRota.filter((b) => b.bag_status).length;
            const total = bagsDaRota.length;

            return (
              <div key={rota.id} className="rota-bloco">
                <div className="rota-header">
                  <div>
                    <strong>{rota.route_name}</strong>
                    <span className="rota-info">
                      Vaga {rota.parking_spot}
                      {rota.team?.teamName ? ` • ${rota.team.teamName}` : ""}
                    </span>
                  </div>
                  <span className="rota-contador">
                    {bipadas} / {total} bipadas
                  </span>
                </div>

                {total === 0 ? (
                  <p className="lista-vazia">Nenhuma bag nesta rota.</p>
                ) : (
                  <div className="grade-bags">
                    {bagsDaRota
                      .sort((a, b) => a.numberBag - b.numberBag)
                      .map((bag) => (
                        <div
                          key={bag.id}
                          className={
                            bag.bag_status
                              ? "bag-quadrado bag-bipada"
                              : "bag-quadrado"
                          }
                          title={`Saca ${bag.numberBag} — ${
                            bag.bag_status ? "bipada" : "não bipada"
                          }`}
                        >
                          {bag.numberBag}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>

      </main>
    </>
  );
}