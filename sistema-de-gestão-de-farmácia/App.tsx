
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Medicamentos from './pages/Medicamentos';
import Categorias from './pages/Categorias';
import Clientes from './pages/Clientes';
import Vendas from './pages/Vendas';
import Estoque from './pages/Estoque';
import Alertas from './pages/Alertas';
import NovaVenda from './pages/NovaVenda';

function App() {
  return (
    <HashRouter>
      <NotificationProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="medicamentos" element={<Medicamentos />} />
              <Route path="categorias" element={<Categorias />} />
              <Route path="clientes" element={<Clientes />} />
              <Route path="vendas" element={<Vendas />} />
              <Route path="vendas/nova" element={<NovaVenda />} />
              <Route path="estoque" element={<Estoque />} />
              <Route path="alertas" element={<Alertas />} />
            </Route>
          </Routes>
        </AuthProvider>
      </NotificationProvider>
    </HashRouter>
  );
}

export default App;
