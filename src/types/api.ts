export interface Cliente {
  id?: number;
  nomeCliente: string;
  cpf: string;
  telefone: string;
  email: string;
  dtNascimento?: string;
}

export interface Imovel {
  id?: number;
  tipoImovel: string;
  endereco: string;
  cidade: string;
  cep: string;
  dormitorios: number;
  banheiros: number;
  suites: number;
  metragem: number;
  valorAluguelSug: number;
  valorDiaria: number;
  obs?: string;
}

export interface Locacao {
  id?: number;
  imovel: Imovel;
  inquilino: Cliente;
  ativo: boolean;
  dataInicio: string;
  dataFim: string;
  diaVencimento: number;
  percMulta: number;
  qtdDiarias?: number;
  valorTotal?: number;
  obs?: string;
}

export interface LocacaoPayload {
  idImovel: number;
  idInquilino: number;
  ativo: boolean;
  dataInicio: string;
  dataFim: string;
  diaVencimento: number;
  percMulta: number;
  obs?: string;
}

export interface Aluguel {
  id?: number;
  locacao: Locacao;
  dtVencimento: string;
  valorPago?: number | null;
  obs?: string;
}

export interface AluguelPayload {
  idLocacao: number;
  dtVencimento: string;
  valorPago?: number | null;
  obs?: string;
}

export interface Usuario {
  id?: number;
  nome: string;
  login: string;
  ativo: boolean;
  clienteId?: number | null;
  nomeCliente?: string | null;
  perfis: string[];
}

export interface UsuarioCreatePayload {
  nome: string;
  login: string;
  senha: string;
  clienteId?: number | null;
  perfis: string[];
}

export interface UsuarioUpdatePayload {
  nome: string;
  senha?: string;
  ativo: boolean;
  clienteId?: number | null;
  perfis: string[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}