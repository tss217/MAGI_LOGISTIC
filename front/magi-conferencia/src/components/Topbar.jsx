import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Topbar() {
  const [hora, setHora] = useState("--:--");
  const location = useLocation();

  useEffect(() => {
    const atualizar = () => {
      setHora(
        new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    atualizar();
    const id = setInterval(atualizar, 30000);
    return () => clearInterval(id);
  }, []);

  const linkClass = (path) =>
    location.pathname === path ? "nav-link ativo" : "nav-link";

  return (
    <header className="topbar">
      <div className="brand">
        <span className="logo">MAGI</span>
        <div className="brand-text">
          <span>SISTEMA DE</span>
          <strong>CONFERÊNCIA DE SACAS</strong>
        </div>
      </div>

      <nav className="topbar-nav">
        <Link to="/conferencia" className={linkClass("/conferencia")}>
          Conferência
        </Link>
        <Link to="/cadastro/team" className={linkClass("/cadastro/team")}>
          Time
        </Link>
        <Link to="/cadastro/route" className={linkClass("/cadastro/route")}>
          Rota
        </Link>
        <Link to="/cadastro/bag" className={linkClass("/cadastro/bag")}>
          Bag
        </Link>
      </nav>

      <div className="operator-info">
        <span className="operator">OPERADOR: <strong>NERV-09</strong></span>
        <span className="clock">{hora}</span>
        <button className="logout-btn" title="Sair" aria-label="Sair">↪</button>
      </div>
    </header>
  );
}