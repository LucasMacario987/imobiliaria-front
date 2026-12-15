import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClientesPage } from './pages/ClientesPage';
import { ImoveisPage } from './pages/ImoveisPage';
import { LocacoesPage } from './pages/LocacoesPage';
import { AlugueisPage } from './pages/AlugueisPage';
import { UsuariosPage } from './pages/UsuariosPage.tsx';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/clientes" element={<ClientesPage />} />
              <Route path="/imoveis" element={<ImoveisPage />} />
              <Route path="/locacoes" element={<LocacoesPage />} />
              <Route path="/alugueis" element={<AlugueisPage />} />
              <Route path="/usuarios" element={<UsuariosPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;