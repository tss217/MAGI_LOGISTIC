import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Conferencia from "./pages/Conferencia";
import CadastroTeam from "./pages/CadastroTeam";
import CadastroRoute from "./pages/CadastroRoute";
import CadastroBag from "./pages/CadastroBag";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/conferencia" replace />} />
        <Route path="/conferencia" element={<Conferencia />} />
        <Route path="/cadastro/team" element={<CadastroTeam />} />
        <Route path="/cadastro/route" element={<CadastroRoute />} />
        <Route path="/cadastro/bag" element={<CadastroBag />} />
      </Routes>
    </BrowserRouter>
  );
}