import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  FileSignature,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { api, extractList, formatCurrency, formatDate } from '../services/api';
import type { Aluguel, Cliente, Imovel, Locacao, Usuario } from '../types/api';

export function DashboardPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [alugueis, setAlugueis] = useState<Aluguel[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setError(null);
      try {
        const [
          resClientes,
          resImoveis,
          resLocacoes,
          resAlugueis,
          resUsuarios,
        ] = await Promise.allSettled([
          api.get('/clientes'),
          api.get('/imoveis'),
          api.get('/locacoes'),
          api.get('/alugueis'),
          api.get('/usuarios'),
        ]);

        if (resClientes.status === 'fulfilled') {
          setClientes(extractList<Cliente>(resClientes.value.data));
        }
        if (resImoveis.status === 'fulfilled') {
          setImoveis(extractList<Imovel>(resImoveis.value.data));
        }
        if (resLocacoes.status === 'fulfilled') {
          setLocacoes(extractList<Locacao>(resLocacoes.value.data));
        }
        if (resAlugueis.status === 'fulfilled') {
          setAlugueis(extractList<Aluguel>(resAlugueis.value.data));
        }
        if (resUsuarios.status === 'fulfilled') {
          setUsuarios(extractList<Usuario>(resUsuarios.value.data));
        }
      } catch {
        setError('Não foi possível carregar os indicadores do painel.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const locacoesAtivas = locacoes.filter((l) => l.ativo);
  const imoveisOcupadosIds = new Set(
    locacoesAtivas.map((l) => l.imovel?.id).filter(Boolean)
  );
  const imoveisDisponiveis = imoveis.filter(
    (i) => !imoveisOcupadosIds.has(i.id)
  ).length;

  const alugueisPendentes = alugueis.filter(
    (a) => a.valorPago === null || a.valorPago === undefined || a.valorPago <= 0
  );
  const receitaRecebida = alugueis.reduce(
    (acc, item) => acc + (item.valorPago ?? 0),
    0
  );

  const cards = [
    {
      label: 'Clientes Cadastrados',
      value: clientes.length,
      sub: 'Inquilinos e contatos',
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
      to: '/clientes',
    },
    {
      label: 'Imóveis',
      value: `${imoveisDisponiveis} / ${imoveis.length}`,
      sub: 'Disponíveis para locação',
      icon: Building2,
      color: 'bg-indigo-50 text-indigo-600',
      to: '/imoveis',
    },
    {
      label: 'Locações Ativas',
      value: locacoesAtivas.length,
      sub: `${locacoes.length} contratos no total`,
      icon: FileSignature,
      color: 'bg-emerald-50 text-emerald-600',
      to: '/locacoes',
    },
    {
      label: 'Aluguéis Pendentes',
      value: alugueisPendentes.length,
      sub: `Recebido: ${formatCurrency(receitaRecebida)}`,
      icon: Wallet,
      color: 'bg-amber-50 text-amber-600',
      to: '/alugueis',
    },
    {
      label: 'Usuários do Sistema',
      value: usuarios.length,
      sub: 'Contas e perfis de acesso',
      icon: ShieldCheck,
      color: 'bg-purple-50 text-purple-600',
      to: '/usuarios',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Visão Geral</h1>
        <p className="text-sm text-slate-500 mt-1">
          Acompanhe os indicadores operacionais e financeiros da imobiliária
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-2xl bg-white border border-slate-200 p-5 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  to={card.to}
                  className="group rounded-2xl bg-white border border-slate-200 p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {card.label}
                      </p>
                      <p className="text-2xl font-bold text-slate-900 mt-1.5">
                        {card.value}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
                    </div>
                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-1 text-xs font-medium text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                    Gerenciar
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-800">
                  Locações Ativas Recentes
                </h2>
                <Link
                  to="/locacoes"
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  Ver todas
                </Link>
              </div>
              {locacoesAtivas.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">
                  Nenhuma locação ativa cadastrada.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {locacoesAtivas.slice(0, 5).map((loc) => (
                    <div
                      key={loc.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {loc.imovel
                            ? `${loc.imovel.tipoImovel} - ${loc.imovel.endereco}`
                            : `Locação #${loc.id}`}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          Inquilino: {loc.inquilino?.nomeCliente ?? '—'} • Venc.
                          dia {loc.diaVencimento}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-emerald-600 shrink-0">
                        {formatCurrency(loc.valorTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-800">
                  Aluguéis Pendentes
                </h2>
                <Link
                  to="/alugueis"
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  Ver todos
                </Link>
              </div>
              {alugueisPendentes.length === 0 ? (
                <p className="text-sm text-slate-400 py-6 text-center">
                  Nenhum aluguel pendente no momento.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {alugueisPendentes.slice(0, 5).map((aluguel) => (
                    <div
                      key={aluguel.id}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          Locação #{aluguel.locacao?.id ?? '—'} —{' '}
                          {aluguel.locacao?.inquilino?.nomeCliente ?? ''}
                        </p>
                        <p className="text-xs text-slate-500">
                          Vencimento: {formatDate(aluguel.dtVencimento)}
                        </p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                        Em aberto
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}