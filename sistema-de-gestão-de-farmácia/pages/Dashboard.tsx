
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import { AlertaEstoqueBaixo, AlertaValidadeProxima, Venda, Medicamento } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [medicamentosCount, setMedicamentosCount] = useState(0);
    const [estoqueBaixoCount, setEstoqueBaixoCount] = useState(0);
    const [validadeProximaCount, setValidadeProximaCount] = useState(0);
    const [ultimasVendas, setUltimasVendas] = useState<Venda[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [
                medicamentosRes,
                estoqueBaixoRes,
                validadeProximaRes,
                vendasRes
            ] = await Promise.all([
                api.get<Medicamento[]>('/medicamentos'),
                api.get<AlertaEstoqueBaixo[]>('/alertas/estoque-baixo'),
                api.get<AlertaValidadeProxima[]>('/alertas/validade-proxima'),
                api.get<Venda[]>('/vendas')
            ]);

            setMedicamentosCount(medicamentosRes.data.length);
            setEstoqueBaixoCount(estoqueBaixoRes.data.length);
            setValidadeProximaCount(validadeProximaRes.data.length);
            
            // Ordenar vendas por ID (descendente) - vendas mais recentes têm IDs maiores
            const vendasOrdenadas = vendasRes.data.sort((a, b) => b.id - a.id);
            
            setUltimasVendas(vendasOrdenadas.slice(0, 5)); // Get last 5 sales
        } catch (error: any) {
            const mensagem = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem || error?.message || 'Erro ao carregar dados do dashboard';
            console.error("Failed to fetch dashboard data", mensagem);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Recarregar dados quando a página fica visível
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchData();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    if (loading) {
        return <Spinner />;
    }

    return (
        <div className="space-y-4 sm:space-y-8 px-2 sm:px-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text">Dashboard</h1>
                <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Atualizado automaticamente</div>
            </div>

            {/* Cards de Estatísticas com animação */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {/* Card Total de Medicamentos */}
                <div className="group relative bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-12 -mt-12 sm:-mr-16 sm:-mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <div className="p-2 sm:p-3 bg-white bg-opacity-20 rounded-lg sm:rounded-xl backdrop-blur-sm">
                                <PillIcon />
                            </div>
                            <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">{medicamentosCount}</div>
                        </div>
                        <h3 className="text-white text-opacity-90 font-medium text-sm sm:text-base lg:text-lg mb-2">Total de Medicamentos</h3>
                        <Link to="/medicamentos" className="inline-flex items-center text-sm text-white hover:text-cyan-100 font-semibold transition-colors">
                            Ver Medicamentos
                            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                </div>

                {/* Card Alertas de Estoque Baixo */}
                <div className="group relative bg-gradient-to-br from-gray-600 to-gray-700 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-12 -mt-12 sm:-mr-16 sm:-mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <div className="p-2 sm:p-3 bg-white bg-opacity-20 rounded-lg sm:rounded-xl backdrop-blur-sm">
                                <AlertIcon />
                            </div>
                            <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">{estoqueBaixoCount}</div>
                        </div>
                        <h3 className="text-white text-opacity-90 font-medium text-sm sm:text-base lg:text-lg mb-2">Alertas de Estoque Baixo</h3>
                        {estoqueBaixoCount > 0 && (
                            <Link to="/alertas" className="inline-flex items-center text-sm text-white hover:text-gray-200 font-semibold transition-colors">
                                Ver Alertas
                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Card Alertas de Validade */}
                <div className="group relative bg-gradient-to-br from-red-500 to-red-600 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-12 -mt-12 sm:-mr-16 sm:-mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-3 sm:mb-4">
                            <div className="p-2 sm:p-3 bg-white bg-opacity-20 rounded-lg sm:rounded-xl backdrop-blur-sm">
                                <CalendarIcon />
                            </div>
                            <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white">{validadeProximaCount}</div>
                        </div>
                        <h3 className="text-white text-opacity-90 font-medium text-sm sm:text-base lg:text-lg mb-2">Alertas de Validade</h3>
                        {validadeProximaCount > 0 && (
                            <Link to="/alertas" className="inline-flex items-center text-sm text-white hover:text-red-100 font-semibold transition-colors">
                                Ver Alertas
                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Gráfico de Últimas Vendas */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 overflow-hidden relative">
                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4 sm:mb-8">
                        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">Últimas Vendas</h2>
                        <div className="flex items-center space-x-2 text-cyan-400">
                            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                            <span className="text-sm font-medium">Live</span>
                        </div>
                    </div>

                    {/* Gráfico de barras visual */}
                    <div className="space-y-4">
                        {ultimasVendas.map((venda, index) => {
                            const dataSemHora = venda.data ? venda.data.split(' ')[0] : '—';
                            const maxTotal = Math.max(...ultimasVendas.map(v => v.total));
                            const widthPercentage = (venda.total / maxTotal) * 100;
                            const colors = [
                                'from-cyan-400 to-cyan-500',
                                'from-red-500 to-red-600',
                                'from-gray-600 to-gray-700',
                                'from-cyan-500 to-cyan-600',
                                'from-red-600 to-red-700'
                            ];
                            
                            return (
                                <div key={venda.id} className="group">
                                    <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                                        <div className="flex items-center space-x-3">
                                            <span className="text-white font-semibold">#{index + 1}</span>
                                            <span className="text-white font-medium">{venda.cliente.nome}</span>
                                        </div>
                                        <span className="text-gray-400">{dataSemHora}</span>
                                    </div>
                                    <div className="relative h-12 bg-slate-700 bg-opacity-30 rounded-xl overflow-hidden backdrop-blur-sm">
                                        <div 
                                            className={`h-full bg-gradient-to-r ${colors[index]} rounded-xl shadow-lg transform transition-all duration-1000 ease-out flex items-center justify-end pr-4 group-hover:scale-x-105 origin-left`}
                                            style={{ width: `${widthPercentage}%`, minWidth: '80px' }}
                                        >
                                            <span className="font-bold text-white text-lg drop-shadow-lg">
                                                {formatCurrency(venda.total)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Legenda do valor máximo */}
                    {ultimasVendas.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-slate-700 flex items-center justify-between text-sm">
                            <div className="text-gray-400">
                                <span className="font-medium text-white">Total:</span> {formatCurrency(ultimasVendas.reduce((sum, v) => sum + v.total, 0))}
                            </div>
                            <div className="text-gray-400">
                                <span className="font-medium text-white">Média:</span> {formatCurrency(ultimasVendas.reduce((sum, v) => sum + v.total, 0) / ultimasVendas.length)}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};


// Icons
const PillIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.215 20.65A8.992 8.992 0 013.35 13.785a8.992 8.992 0 016.865-6.865 8.992 8.992 0 0110.45 10.45 8.992 8.992 0 01-10.45 3.28zM14 9l-5 5" /></svg>;
const AlertIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const CalendarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;


export default Dashboard;
