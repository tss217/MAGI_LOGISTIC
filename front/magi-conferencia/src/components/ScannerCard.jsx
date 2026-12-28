import { useState } from "react";
import api from "../services/api";

export default function ScannerCard({ onConferida }) {
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [carregando, setCarregando] = useState(false);

  async function conferir(e) {
    e.preventDefault();
    const numero = parseInt(codigo.trim(), 10);

    if (isNaN(numero)) {
      setResultado({
        ok: false,
        mensagem: "Digite um número de saca válido (ex.: 42).",
      });
      return;
    }

    setResultado(null);
    setCarregando(true);

    try {
      const { data } = await api.get(`/bag/beep/${numero}`);

      setResultado({
        ok: true,
        mensagem: "SACA CONFERIDA COM SUCESSO",
        saca: data.numberBag,
        rota: data.route?.route_name ?? "—",
        vaga: data.route?.parking_spot ?? "—",
        time: data.route?.team?.teamName ?? "—",
        status: data.bag_status,
      });

      setCodigo("");
      if (onConferida) onConferida();
    } catch (err) {
      setResultado({
        ok: false,
        mensagem:
          err.response?.data?.detail ||
          "Erro ao conferir. Verifique o número da saca.",
      });
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="scanner-card">
      <div className="hazard-bar"></div>
      <h1 className="scanner-title">LEITURA DE CÓDIGO DE BARRAS</h1>

      <form className="scanner-form" onSubmit={conferir}>
        <div className="barcode-icon" aria-hidden="true"></div>
        <input
          type="text"
          className="barcode-input"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          placeholder="BIPE O NÚMERO DA SACA..."
          autoFocus
          disabled={carregando}
        />
        <button type="submit" className="btn-primary" disabled={carregando}>
          {carregando ? "CONFERINDO..." : "CONFERIR [ENTER]"}
        </button>
      </form>

      {resultado?.ok && (
        <>
          <div className="alert-success">
            <div className="alert-header">
              <span className="check-icon">✓</span>
              <strong>{resultado.mensagem}</strong>
            </div>
            <ul className="alert-details">
              <li>SACA: {resultado.saca}</li>
              <li>ROTA: {resultado.rota}</li>
              <li>VAGA: {resultado.vaga}</li>
              <li>TIME: {resultado.time}</li>
            </ul>
          </div>
          <p className="consensus-text">MAGI CONSENSUS: 3/3 APROVADO</p>
        </>
      )}

      {resultado && !resultado.ok && (
        <div className="alert-error">
          <strong>⚠ {resultado.mensagem}</strong>
        </div>
      )}
    </section>
  );
}