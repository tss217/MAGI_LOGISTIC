export function InfoCardVaga({ rota }) {
  return (
    <article className="info-card">
      <h2>ROTA ATUAL <span>→</span></h2>
      <p className="card-highlight">
        {rota ? `${rota.route_name} (Vaga ${rota.parking_spot})` : "—"}
      </p>
      <p className="card-sub">
        Time: {rota?.team?.teamName ?? "—"}
      </p>
    </article>
  );
}

export function InfoCardProgresso({ resumo }) {
  const pct = resumo?.done_porcent ?? 0;
  const conferidas = resumo?.count ?? 0;
  const faltam = resumo?.missing ?? 0;
  const total = conferidas + faltam;

  return (
    <article className="info-card">
      <h2>PROGRESSO <span>→</span></h2>
      <p className="card-highlight">
        {conferidas} / {total} Sacas ({pct.toFixed(0)}%)
      </p>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </article>
  );
}

export function InfoCardRecentes({ conferidas }) {
  return (
    <article className="info-card">
      <h2>ÚLTIMAS CONFERIDAS <span>→</span></h2>
      <ul className="recent-list">
        {conferidas.length === 0 && <li>Nenhuma saca conferida ainda.</li>}
        {conferidas.slice(0, 3).map((b) => (
          <li key={b.id}>
            <span className="dot"></span>{" "}
            SACA-{String(b.numberBag).padStart(4, "0")} —{" "}
            {b.route?.route_name ?? "—"}
          </li>
        ))}
      </ul>
    </article>
  );
}