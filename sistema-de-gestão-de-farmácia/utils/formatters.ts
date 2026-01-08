
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatDate = (dateInput?: string | Date | null): string => {
  // Retorna vazio para valores inexistentes
  if (!dateInput) return '';

  // Se já for Date
  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime())
      ? ''
      : dateInput.toLocaleDateString('pt-BR');
  }

  const dateString = String(dateInput).trim();
  if (!dateString) return '';

  // ISO (yyyy-MM-ddTHH:mm:ssZ)
  if (dateString.includes('T')) {
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? '' : date.toLocaleDateString('pt-BR');
  }

  // dd/MM/yyyy
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
    return dateString;
  }

  // yyyy-MM-dd
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  }

  // Tenta converter genericamente
  const generic = new Date(dateString);
  return isNaN(generic.getTime()) ? dateString : generic.toLocaleDateString('pt-BR');
};

export const formatInputDateToISO = (dateString: string): string => {
  // from dd/MM/yyyy to yyyy-MM-dd
  if (!dateString || !/\d{2}\/\d{2}\/\d{4}/.test(dateString)) return '';
  const [day, month, year] = dateString.split('/');
  return `${year}-${month}-${day}`;
};

export const formatISOToInputDate = (isoString: string): string => {
  // from yyyy-MM-dd to dd/MM/yyyy
  if (!isoString) return '';
  const date = new Date(isoString);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = date.getUTCFullYear();
  return `${day}/${month}/${year}`;
};


export const formatCPF = (cpf: string): string => {
  if (!cpf) return '';
  cpf = cpf.replace(/\D/g, ''); // Remove non-digit characters
  cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
  cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
  cpf = cpf.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  return cpf;
};

// Mask functions for inputs
export const maskCPF = (value: string): string => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .substring(0, 14);
};

export const maskDate = (value: string): string => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2})(\d)/, '$1/$2')
    .substring(0, 10);
};
