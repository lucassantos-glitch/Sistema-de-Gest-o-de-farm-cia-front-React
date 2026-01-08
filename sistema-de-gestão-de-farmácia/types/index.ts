
export interface Categoria {
  id: number;
  nome: string;
}

export interface Medicamento {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
  validade: string; // "dd/MM/yyyy"
  ativo: boolean;
  categoria: Categoria;
}

export interface Cliente {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  dataNascimento: string; // "dd/MM/yyyy"
}

export interface VendaItem {
  id?: number;
  medicamento: Medicamento;
  quantidade: number;
  precoUnitario: number;
}

export interface Venda {
  id: number;
  cliente: Cliente;
  itens: VendaItem[];
  total: number;
  data: string; // Backend retorna como 'data' no formato dd/MM/yyyy HH:mm:ss
}

export interface EstoqueHistorico {
    id: number;
    tipo: 'ENTRADA' | 'SAIDA';
    quantidade: number;
    dataMovimentacao: string;
    saldoAtual?: number; // Estoque atual após a movimentação
    medicamento: {
        id: number;
        nome: string;
    }
}

export interface AlertaEstoqueBaixo {
    id: number;
    nome: string;
    quantidade: number;
}

export interface AlertaValidadeProxima {
    id: number;
    nome: string;
    validade: string;
    diasParaVencer: number;
}

export interface ApiValidationError {
  erro: string;
  campos: { [key: string]: string };
  status: number;
}
