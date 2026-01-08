
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AlertaEstoqueBaixo, AlertaValidadeProxima } from '../types';
import { useNotification } from '../hooks/useNotification';
import Spinner from '../components/Spinner';
import { formatDate } from '../utils/formatters';

const Alertas = () => {
    const [estoqueBaixo, setEstoqueBaixo] = useState<AlertaEstoqueBaixo[]>([]);
    const [validadeProxima, setValidadeProxima] = useState<AlertaValidadeProxima[]>([]);
    const [loading, setLoading] = useState(true);
    const { addNotification } = useNotification();

    // Função para calcular dias até vencer
    const calcularDiasParaVencer = (dataValidade: string): number => {
        if (!dataValidade) return 0;
        
        let dataVencimento: Date;
        
        // Verificar se é formato ISO (YYYY-MM-DD) ou brasileiro (dd/MM/yyyy)
        if (dataValidade.includes('-')) {
            // Formato ISO: YYYY-MM-DD
            dataVencimento = new Date(dataValidade + 'T00:00:00');
        } else {
            // Formato brasileiro: dd/MM/yyyy
            const partes = dataValidade.split('/');
            if (partes.length !== 3) return 0;
            const dia = parseInt(partes[0], 10);
            const mes = parseInt(partes[1], 10) - 1;
            const ano = parseInt(partes[2], 10);
            dataVencimento = new Date(ano, mes, dia);
        }
        
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        dataVencimento.setHours(0, 0, 0, 0);
        
        const diferencaMs = dataVencimento.getTime() - hoje.getTime();
        const diferencaDias = Math.ceil(diferencaMs / (1000 * 60 * 60 * 24));
        
        return diferencaDias;
    };

    // Função para formatar data ISO para dd/MM/yyyy
    const formatarData = (dataISO: string): string => {
        if (!dataISO) return '';
        
        if (dataISO.includes('-')) {
            // Formato ISO: YYYY-MM-DD
            const [ano, mes, dia] = dataISO.split('-');
            return `${dia}/${mes}/${ano}`;
        }
        
        // Já está em formato brasileiro
        return dataISO;
    };

    useEffect(() => {
        const fetchAlertas = async () => {
            try {
                const [estoqueRes, validadeRes] = await Promise.all([
                    api.get<AlertaEstoqueBaixo[]>('/alertas/estoque-baixo'),
                    api.get<AlertaValidadeProxima[]>('/alertas/validade-proxima'),
                ]);
                setEstoqueBaixo(estoqueRes.data);
                setValidadeProxima(validadeRes.data);
            } catch (error: any) {
                const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Não foi possível carregar os alertas. Verifique sua conexão.';
                addNotification(mensagemErro, 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchAlertas();
    }, [addNotification]);
    
    if (loading) return <Spinner />;

    return (
        <div className="min-h-screen px-2 sm:px-0">
            <style>
                {`
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                `}
            </style>

            {/* Header */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 mb-4 sm:mb-8 border-2 border-gray-700">
                <h1 className="text-2xl sm:text-3xl lg:text-5xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text mb-1 sm:mb-2">
                    Alertas
                </h1>
                <p className="text-gray-400 text-xs sm:text-sm lg:text-lg">Monitoramento de estoque e validades</p>
            </div>

            {/* Grid de Alertas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Estoque Baixo */}
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl sm:rounded-2xl shadow-2xl border-2 border-gray-700 overflow-hidden">
                    <div className="bg-gradient-to-r from-yellow-600 to-orange-500 p-4 sm:p-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 sm:gap-3">
                            <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Estoque Baixo
                        </h2>
                    </div>
                    <div className="p-4 sm:p-6">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b-2 border-gray-700">
                                        <th className="text-left py-3 sm:py-4 px-3 sm:px-4 text-gray-400 font-semibold uppercase text-xs sm:text-sm">Medicamento</th>
                                        <th className="text-center py-3 sm:py-4 px-3 sm:px-4 text-gray-400 font-semibold uppercase text-xs sm:text-sm">Quantidade</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {estoqueBaixo.map((item, index) => (
                                        <tr 
                                            key={item.id}
                                            className="border-b border-gray-700 hover:bg-slate-700/50 transition-all"
                                            style={{
                                                animation: 'fadeIn 0.5s ease-out both',
                                                animationDelay: `${index * 0.05}s`
                                            }}
                                        >
                                            <td className="py-4 px-4 text-white font-medium">{item.nome}</td>
                                            <td className="py-4 px-4 text-center">
                                                <span className="bg-yellow-600 text-white px-4 py-2 rounded-lg font-bold text-lg">
                                                    {item.quantidade}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {estoqueBaixo.length === 0 && (
                                        <tr>
                                            <td colSpan={2} className="text-center py-8 text-gray-500">
                                                Nenhum alerta de estoque baixo.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Validade Próxima */}
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl border-2 border-gray-700 overflow-hidden">
                    <div className="bg-gradient-to-r from-red-600 to-red-500 p-6">
                        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Validade Próxima
                        </h2>
                    </div>
                    <div className="p-6">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b-2 border-gray-700">
                                        <th className="text-left py-4 px-4 text-gray-400 font-semibold uppercase text-sm">Medicamento</th>
                                        <th className="text-center py-4 px-4 text-gray-400 font-semibold uppercase text-sm">Data</th>
                                        <th className="text-center py-4 px-4 text-gray-400 font-semibold uppercase text-sm">Dias</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {validadeProxima.map((item, index) => {
                                        const diasParaVencer = item.diasParaVencer ?? calcularDiasParaVencer(item.validade);
                                        const dataFormatada = formatarData(item.validade);
                                        return (
                                            <tr 
                                                key={item.id}
                                                className="border-b border-gray-700 hover:bg-slate-700/50 transition-all"
                                                style={{
                                                    animation: 'fadeIn 0.5s ease-out both',
                                                    animationDelay: `${index * 0.05}s`
                                                }}
                                            >
                                                <td className="py-4 px-4 text-white font-medium">{item.nome}</td>
                                                <td className="py-4 px-4 text-center text-gray-300 font-mono">{dataFormatada}</td>
                                                <td className="py-4 px-4 text-center">
                                                    <span className={`px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap ${
                                                        diasParaVencer <= 0 ? 'bg-red-600 text-white' :
                                                        diasParaVencer <= 7 ? 'bg-red-500 text-white' : 
                                                        diasParaVencer <= 30 ? 'bg-yellow-500 text-white' : 
                                                        'bg-green-500 text-white'
                                                    }`}>
                                                        {diasParaVencer} {diasParaVencer === 1 ? 'dia' : 'dias'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {validadeProxima.length === 0 && (
                                        <tr>
                                            <td colSpan={3} className="text-center py-8 text-gray-500">
                                                Nenhum alerta de validade próxima.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Alertas;
