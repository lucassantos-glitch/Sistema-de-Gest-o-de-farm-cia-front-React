
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { useNotification } from '../hooks/useNotification';

const Login = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const { addNotification, clearNotification } = useNotification();
  const navigate = useNavigate();

  // Se já estiver autenticado, redireciona para o dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Ao entrar na tela de login, limpe notificações pendentes (ex.: logout anterior)
  useEffect(() => {
    clearNotification();
  }, [clearNotification]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { username, password });
      if (response.data.token) {
        login(response.data.token);
        addNotification('Login bem-sucedido!', 'success');
        // Fallback de navegação caso o contexto não redirecione
        navigate('/dashboard', { replace: true });
      } else {
        throw new Error('Token não encontrado na resposta');
      }
    } catch (error: any) {
      const status = error?.response?.status;
      const mensagemBackend = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem;
      if (status === 401) {
        addNotification(mensagemBackend || 'Usuário ou senha inválidos', 'error');
      } else if (status === 403) {
        addNotification(mensagemBackend || 'Acesso negado. Verifique suas permissões', 'warning');
      } else if (status === 500) {
        addNotification(mensagemBackend || 'Erro no servidor. Tente novamente mais tarde', 'error');
      } else if (error?.code === 'ECONNABORTED') {
        addNotification('Tempo de conexão esgotado. Tente novamente', 'warning');
      } else if (mensagemBackend) {
        addNotification(`Falha no login: ${mensagemBackend}`, 'error');
      } else if (error?.message) {
        addNotification(`Falha no login: ${error.message}`, 'error');
      } else {
        addNotification('Falha no login. Verifique suas credenciais', 'error');
      }
      console.error('Login failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="flex items-center justify-center min-h-screen relative bg-gray-900 px-4"
      style={{
        backgroundImage: `url('/login-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      
      <div className="w-full max-w-md relative z-10">
        <div className="bg-white bg-opacity-60 dark:bg-gray-800 dark:bg-opacity-60 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
          {/* Logo e Header */}
          <div className="bg-white bg-opacity-50 px-4 sm:px-8 py-8 sm:py-12 text-center border-b-4 border-gray-100 border-opacity-30">
            <div className="flex justify-center items-center mb-4 sm:mb-6">
              <div className="flex items-center gap-1 sm:gap-2">
                {/* E vermelho - L virado para direita */}
                <div className="relative w-10 h-14 sm:w-12 sm:h-16">
                  <div className="absolute top-0 left-0 w-10 sm:w-12 h-5 sm:h-6 bg-red-500"></div>
                  <div className="absolute bottom-0 left-0 w-10 sm:w-12 h-5 sm:h-6 bg-red-500"></div>
                  <div className="absolute top-0 left-0 w-5 sm:w-6 h-14 sm:h-16 bg-red-500"></div>
                </div>
                {/* D ciano - L virado para esquerda */}
                <div className="relative w-10 h-14 sm:w-12 sm:h-16">
                  <div className="absolute top-0 right-0 w-10 sm:w-12 h-5 sm:h-6 bg-cyan-400"></div>
                  <div className="absolute bottom-0 right-0 w-10 sm:w-12 h-5 sm:h-6 bg-cyan-400"></div>
                  <div className="absolute top-0 right-0 w-5 sm:w-6 h-14 sm:h-16 bg-cyan-400"></div>
                </div>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
              Grupo <span className="font-black">DPSP</span>
            </h1>
            <p className="text-gray-600 text-xs sm:text-sm">Gestão Completa de Medicamentos</p>
          </div>

          {/* Formulário */}
          <div className="px-4 sm:px-8 py-6 sm:py-10 bg-white bg-opacity-40 dark:bg-gray-800 dark:bg-opacity-40">
            <div className="mb-8 text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Identificação: Preencha seus dados cadastrados nos campos abaixo
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Campo Usuário */}
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Usuário
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-500 dark:focus:border-green-400 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="Digite seu usuário"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              {/* Campo Senha */}
              <div>
                <label htmlFor="password-input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Senha
                </label>
                <input
                  id="password-input"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-500 dark:focus:border-green-400 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* Botão Entrar */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Entrando...
                  </span>
                ) : 'Entrar'}
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 dark:bg-gray-900 px-8 py-4 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              © 2026 Sistema de Gestão de Farmácia. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const PillIcon = ({className = "w-6 h-6"}) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.215 20.65A8.992 8.992 0 013.35 13.785a8.992 8.992 0 016.865-6.865 8.992 8.992 0 0110.45 10.45 8.992 8.992 0 01-10.45 3.28zM14 9l-5 5" /></svg>;

export default Login;
