import { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import Topbar from "../components/Topbar";
import ScannerCard from "../components/ScannerCard";
import {
  InfoCardVaga,
  InfoCardProgresso,
  InfoCardRecentes,
} from "../components/InfoCards";

export default function Conferencia() {
  const [rotaAtual, setRotaAtual] = useState(null);
  const [resumo, setResumo] = useState(null);
  const [conferidas, setConferidas] = useState([]);
  const [erroConexao, setErroConexao] = useState(null);

  const carregar = useCallback(async () => {
    try {
      setErroConexao(null);

      const { data: rotas } = await api.get("/route/");
      setRotaAtual(rotas[0] ?? null);

      const { data: beeped } = await api.get("/bag/beeped/");
      setResumo({
        count: beeped.count,
        missing: beeped.missing,
        done_porcent: beeped.done_porcent,
      });

      // bags já conferidas, mais recentes primeiro (ordena por id)
      const ordenadas = [...beeped.bags].sort((a, b) => b.id - a.id);
      setConferidas(ordenadas);
    } catch (e) {
      console.error("Erro ao carregar:", e);
      setErroConexao(
        e.response?.data?.detail ||
          `${e.message} — verifique se o FastAPI está em http://localhost:8000`
      );
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <>
      <Topbar />
      <main className="container">
        {erroConexao && (
          <div className="alert-error">
            ⚠ Não foi possível conectar ao FastAPI. {erroConexao}
          </div>
        )}

        <ScannerCard onConferida={carregar} />

        <section className="bottom-grid">
          <InfoCardVaga rota={rotaAtual} />
          <InfoCardProgresso resumo={resumo} />
          <InfoCardRecentes conferidas={conferidas} />
        </section>
      </main>
    </>
  );
}