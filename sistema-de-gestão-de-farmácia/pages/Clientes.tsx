
import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Cliente, ApiValidationError } from '../types';
import { formatCPF, maskCPF, maskDate, formatInputDateToISO, formatISOToInputDate } from '../utils/formatters';
import { useNotification } from '../hooks/useNotification';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const Clientes = () => {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
    const [formState, setFormState] = useState({
        nome: '',
        cpf: '',
        email: '',
        dataNascimento: ''
    });
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
    const [searchTerm, setSearchTerm] = useState('');
    const { addNotification } = useNotification();

    const fetchClientes = useCallback(async () => {
        try {
            const response = await api.get<Cliente[]>('/clientes');
            setClientes(response.data);
        } catch (error: any) {
            const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Não foi possível carregar a lista de clientes. Verifique sua conexão.';
            addNotification(mensagemErro, 'error');
        } finally {
            setLoading(false);
        }
    }, [addNotification]);

    useEffect(() => {
        fetchClientes();
    }, [fetchClientes]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === 'cpf') {
            setFormState(prev => ({ ...prev, cpf: maskCPF(value) }));
        } else if (name === 'dataNascimento') {
            setFormState(prev => ({ ...prev, dataNascimento: maskDate(value) }));
        } else {
            setFormState(prev => ({ ...prev, [name]: value }));
        }
    };

    const resetForm = () => {
        setFormState({ nome: '', cpf: '', email: '', dataNascimento: '' });
        setFormErrors({});
        setEditingCliente(null);
    };

    const openModalForNew = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openModalForEdit = (cliente: Cliente) => {
        setEditingCliente(cliente);
        // Backend retorna data no formato dd/MM/yyyy, não precisa converter
        setFormState({
            nome: cliente.nome,
            cpf: cliente.cpf,
            email: cliente.email,
            dataNascimento: cliente.dataNascimento || '', // Usa o formato que já vem do backend
        });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});
        
        // Valida CPF inválido específico
        const cpfLimpo = formState.cpf.replace(/\D/g, '');
        const cpfsInvalidos = [
            '12345678909', // 123.456.789-09
            '00000000000',
            '11111111111',
            '22222222222',
            '33333333333',
            '44444444444',
            '55555555555',
            '66666666666',
            '77777777777',
            '88888888888',
            '99999999999'
        ];

        if (cpfsInvalidos.includes(cpfLimpo)) {
            addNotification('CPF inválido. Este CPF não é aceito.', 'error');
            setFormErrors({ cpf: 'CPF inválido' });
            return;
        }
        
        // Backend espera data no formato dd/MM/yyyy, não ISO
        const dataFormatada = formState.dataNascimento; // Já está em dd/MM/yyyy
        if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataFormatada)) {
            addNotification('Data de nascimento inválida. Use o formato DD/MM/AAAA', 'error');
            return;
        }

        const payload = {
            nome: formState.nome.trim(),
            cpf: formState.cpf, // Envia COM formatação (000.000.000-00)
            email: formState.email.trim(),
            dataNascimento: dataFormatada // dd/MM/yyyy (formato brasileiro)
        };

        console.log('Payload enviado:', payload);

        try {
            if (editingCliente) {
                await api.put(`/clientes/${editingCliente.id}`, payload);
                addNotification('Cliente atualizado com sucesso!', 'success');
            } else {
                await api.post('/clientes', payload);
                addNotification('Cliente criado com sucesso!', 'success');
            }
            fetchClientes();
            setIsModalOpen(false);
            resetForm();
        } catch (error: any) {
            console.error('Erro ao salvar cliente:', error.response?.data || error.message);
            
            if (error.response && error.response.data && error.response.data.campos) {
                const apiError = error.response.data as ApiValidationError;
                setFormErrors(apiError.campos);
                
                // Criar mensagem detalhada listando todos os campos com erro
                const camposErro = Object.entries(apiError.campos);
                if (camposErro.length > 0) {
                    const mensagens = camposErro.map(([campo, mensagem]) => {
                        const campoFormatado = campo.charAt(0).toUpperCase() + campo.slice(1);
                        return `${campoFormatado}: ${mensagem}`;
                    }).join(' • ');
                    addNotification(`Por favor, corrija os seguintes campos: ${mensagens}`, 'error');
                } else {
                    addNotification(apiError.erro || 'Erro de validação. Verifique os campos em destaque.', 'error');
                }
            } else {
                const mensagemErro = error?.response?.data?.mensagem || error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Ocorreu um erro ao salvar o cliente';
                addNotification(mensagemErro, 'error');
            }
        }
    };

    const filteredClientes = clientes.filter(c =>
        c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.cpf.includes(searchTerm) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <Spinner />;

    return (
        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            {/* Header com gradiente */}
            <div className="flex flex-col gap-3 sm:gap-4 bg-gradient-to-r from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text mb-1 sm:mb-2">Clientes</h1>
                    <p className="text-gray-400 text-xs sm:text-sm">Gerencie o cadastro de clientes</p>
                </div>
                <button 
                    onClick={openModalForNew} 
                    className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-lg sm:rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Novo Cliente
                </button>
            </div>

            {/* Barra de busca estilizada */}
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input
                    type="text"
                    placeholder="Buscar cliente por nome, CPF ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg sm:rounded-xl focus:outline-none focus:border-cyan-400 transition-colors text-gray-800 dark:text-white shadow-sm text-sm sm:text-base"
                />
            </div>

            {/* Tabela moderna */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-700 to-gray-800">
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">ID</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Nome</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">CPF</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Email</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Data de Nascimento</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-right text-xs font-bold text-gray-300 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {filteredClientes.map((c, index) => (
                                <tr 
                                    key={c.id} 
                                    className="group hover:bg-gray-800 transition-colors duration-150"
                                    style={{ 
                                        animation: `fadeIn 0.3s ease-in ${index * 0.05}s both`
                                    }}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-cyan-400 font-mono font-semibold">{c.id}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="w-2 h-2 rounded-full bg-cyan-400 mr-3 group-hover:animate-pulse"></div>
                                            <span className="font-semibold text-white text-base">{c.nome}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-300 font-mono">{formatCPF(c.cpf)}</td>
                                    <td className="px-6 py-4 text-gray-300">{c.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-300">{c.dataNascimento || '—'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <button 
                                            onClick={() => openModalForEdit(c)} 
                                            className="font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                                        >
                                            Editar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCliente ? 'Editar Cliente' : 'Novo Cliente'}>
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Nome</label>
                            <input 
                                type="text" 
                                name="nome" 
                                value={formState.nome} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                placeholder="Digite o nome completo"
                                required 
                            />
                            {formErrors.nome && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {formErrors.nome}
                            </p>}
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">CPF</label>
                            <input 
                                type="text" 
                                name="cpf" 
                                value={formState.cpf} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors font-mono" 
                                placeholder="000.000.000-00"
                                required 
                            />
                             {formErrors.cpf && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {formErrors.cpf}
                            </p>}
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Data de Nascimento</label>
                            <input 
                                type="text" 
                                name="dataNascimento" 
                                value={formState.dataNascimento} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                placeholder="31/12/2000"
                                required 
                            />
                        </div>
                         <div className="md:col-span-2">
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Email</label>
                            <input 
                                type="email" 
                                name="email" 
                                value={formState.email} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                placeholder="exemplo@email.com"
                                required 
                            />
                            {formErrors.email && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {formErrors.email}
                            </p>}
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4 pt-4 border-t border-gray-700">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)} 
                            className="px-6 py-3 bg-gray-700 text-gray-200 font-semibold rounded-xl hover:bg-gray-600 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200"
                        >
                            Salvar
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Clientes;
