import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import { api, extractList, formatCurrency, formatDate } from '../services/api';
import type { Aluguel, AluguelPayload, Locacao } from '../types/api';
import { Modal } from '../components/Modal';

export function AlugueisPage() {
  const [alugueis, setAlugueis] = useState<Aluguel[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [idLocacao, setIdLocacao] = useState<number>(0);
  const [dtVencimento, setDtVencimento] = useState('');
  const [valorPago, setValorPago] = useState<string>('');
  const [obs, setObs] = useState('');
  const [saving, setSaving] = useState(false);

  async function fetchData() {
    setLoading(true);
    setError(null);
    try {
      const [resAlu, resLoc] = await Promise.all([
        api.get('/alugueis'),
        api.get('/locacoes'),
      ]);
      setAlugueis(extractList<Aluguel>(resAlu.data));
      setLocacoes(extractList<Locacao>(resLoc.data));
    } catch {
      setError('Erro ao carregar os aluguéis.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setIdLocacao(locacoes[0]?.id ?? 0);
    setDtVencimento(new Date().toISOString().split('T')[0]);
    setValorPago('');
    setObs('');
    setModalOpen(true);
  }

  function openEdit(aluguel: Aluguel) {
    setEditingId(aluguel.id ?? null);
    setIdLocacao(aluguel.locacao?.id ?? 0);
    setDtVencimento(
      aluguel.dtVencimento ? aluguel.dtVencimento.split('T')[0] : ''
    );
    setValorPago(
      aluguel.valorPago !== null && aluguel.valorPago !== undefined
        ? String(aluguel.valorPago)
        : ''
    );
    setObs(aluguel.obs ?? '');
    setModalOpen(true);
  }

  async function handleBaixar(aluguel: Aluguel) {
    if (!aluguel.id || !aluguel.locacao?.id) return;
    const valorSugerido = aluguel.locacao.valorTotal ?? 0;

    try {
      await api.put(`/alugueis/${aluguel.id}`, {
        idLocacao: aluguel.locacao.id,
        dtVencimento: aluguel.dtVencimento.split('T')[0],
        valorPago: valorSugerido,
        obs: aluguel.obs || 'Pago pelo painel',
      } satisfies AluguelPayload);
      await fetchData();
    } catch {
      setError('Não foi possível registrar o pagamento.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: AluguelPayload = {
      idLocacao,
      dtVencimento,
      valorPago: valorPago !== '' ? Number(valorPago) : null,
      obs: obs || undefined,
    };

    try {
      if (editingId) {
        await api.put(`/alugueis/${editingId}`, payload);
      } else {
        await api.post('/alugueis', payload);
      }
      setModalOpen(false);
      await fetchData();
    } catch {
      setError('Não foi possível salvar o lançamento de aluguel.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!window.confirm('Tem certeza que deseja excluir este lançamento?')) return;

    try {
      await api.delete(`/alugueis/${id}`);
      await fetchData();
    } catch {
      setError('Não foi possível excluir o lançamento.');
    }
  }

  const termo = search.toLowerCase();
  const filtered = alugueis.filter((a) => {
    const end = (a.locacao?.imovel?.endereco ?? '').toLowerCase();
    const inq = (a.locacao?.inquilino?.nomeCliente ?? '').toLowerCase();
    return (
      end.includes(termo) ||
      inq.includes(termo) ||
      String(a.locacao?.id ?? '').includes(termo)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Aluguéis</h1>
          <p className="text-sm text-slate-500 mt-1">
            Controle de parcelas, vencimentos e baixas de pagamento
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Novo Lançamento
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por locação, imóvel ou inquilino..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Carregando aluguéis...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Wallet className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">
              Nenhum lançamento encontrado
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Contrato / Imóvel</th>
                  <th className="px-6 py-3.5">Inquilino</th>
                  <th className="px-6 py-3.5">Vencimento</th>
                  <th className="px-6 py-3.5">Valor Pago</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((aluguel) => {
                  const pago =
                    aluguel.valorPago !== null &&
                    aluguel.valorPago !== undefined &&
                    aluguel.valorPago > 0;
                  return (
                    <tr key={aluguel.id} className="hover:bg-slate-50/80">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900">
                          Locação #{aluguel.locacao?.id ?? '—'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {aluguel.locacao?.imovel?.endereco ?? ''}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {aluguel.locacao?.inquilino?.nomeCliente ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatDate(aluguel.dtVencimento)}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {pago ? formatCurrency(aluguel.valorPago) : '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            pago
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {pago ? 'Pago' : 'Em aberto'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1">
                        {!pago && (
                          <button
                            type="button"
                            onClick={() => handleBaixar(aluguel)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            title="Registrar pagamento"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Baixar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(aluguel)}
                          className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(aluguel.id)}
                          className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Lançamento' : 'Novo Lançamento'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Locação *
            </label>
            <select
              required
              value={idLocacao}
              onChange={(e) => setIdLocacao(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            >
              <option value={0} disabled>
                Selecione uma locação...
              </option>
              {locacoes.map((l) => (
                <option key={l.id} value={l.id}>
                  Locação #{l.id} — {l.imovel?.endereco} (
                  {l.inquilino?.nomeCliente})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Data Vencimento *
              </label>
              <input
                type="date"
                required
                value={dtVencimento}
                onChange={(e) => setDtVencimento(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Valor Pago (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={valorPago}
                onChange={(e) => setValorPago(e.target.value)}
                placeholder="Deixe vazio se em aberto"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Observações
            </label>
            <textarea
              rows={2}
              value={obs}
              onChange={(e) => setObs(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}