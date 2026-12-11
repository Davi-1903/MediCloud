import { useEffect, useState } from 'react';
import { GET, POST } from '../../../../../api/user';

const medVazio = { medicamento: '', via: '', posologia: '', duracao: '' };
const inputClass = 'w-full rounded-md border border-gray-300 px-2 py-1 outline-color4';

export default function NovaPrescricao({ patientId, consultasPrescricao, onCreated, onCancel }) {
    const [consultas, setConsultas] = useState([]);
    const [prontuarioId, setProntuarioId] = useState(null);
    const [consultaId, setConsultaId] = useState('');
    const [medicamentos, setMedicamentos] = useState([{ ...medVazio }]);
    const [observacoes, setObservacoes] = useState('');
    const [exames, setExames] = useState('');
    const [atestado, setAtestado] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;
        async function load() {
            try {
                const [cons, pront] = await Promise.all([
                    GET(`/api/appoitments/${patientId}`),
                    GET(`/api/prontuario/${patientId}`),
                ]);
                console.log(cons, pront);
                if (ignore) return;
                if (cons.status === 200) {
                    setConsultas(
                        cons.filter(c => c.status === 'atendido' && !consultasPrescricao.includes(c.id))
                    );
                }
                if (pront.status === 200) setProntuarioId(pront.id);
            } catch (err) {
                console.log(`Erro: ${err.message}`);
            }
        }
        load();
        return () => {
            ignore = true;
        };
    }, [patientId, consultasPrescricao]);

    const setMed = (i, campo) => e =>
        setMedicamentos(ms => ms.map((m, idx) => (idx === i ? { ...m, [campo]: e.target.value } : m)));

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError('');

        const body = {
            consulta_id: Number(consultaId),
            prontuario_id: prontuarioId,
            observacoes: observacoes.trim() || null,
            exames: exames.trim() || null,
            atestado: atestado === '' ? null : Number(atestado),
            medicamentos,
        };

        try {
            const res = await POST('/api/prescricoes', body);
            if (res.status !== 200) {
                setError(typeof res.detail === 'string' ? res.detail : 'Verifique os dados informados');
                return;
            }
            onCreated();
        } catch {
            setError('Não foi possível salvar. Tente novamente.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className='flex flex-col gap-4 rounded-2xl border border-gray-300 p-5'>
            <h2 className='text-xl font-medium'>Nova prescrição</h2>

            <label className='flex flex-col gap-1'>
                <span className='text-gray-400'>Consulta</span>
                <select className={inputClass} required value={consultaId} onChange={e => setConsultaId(e.target.value)}>
                    <option value=''>Selecione uma consulta atendida</option>
                    {consultas.map(c => (
                        <option key={c.id} value={c.id}>
                            {c.data} — {c.diagnostico}
                        </option>
                    ))}
                </select>
                {consultas.length === 0 && (
                    <span className='text-sm text-gray-400'>Nenhuma consulta atendida sem prescrição.</span>
                )}
            </label>

            {medicamentos.map((m, i) => (
                <div key={i} className='grid gap-2 md:grid-cols-4'>
                    <input className={inputClass} required placeholder='Medicamento' value={m.medicamento} onChange={setMed(i, 'medicamento')} />
                    <input className={inputClass} required placeholder='Via' value={m.via} onChange={setMed(i, 'via')} />
                    <input className={inputClass} required placeholder='Posologia' value={m.posologia} onChange={setMed(i, 'posologia')} />
                    <div className='flex gap-2'>
                        <input className={inputClass} required placeholder='Duração' value={m.duracao} onChange={setMed(i, 'duracao')} />
                        {medicamentos.length > 1 && (
                            <button type='button' className='text-red-500' onClick={() => setMedicamentos(ms => ms.filter((_, idx) => idx !== i))}>
                                ✕
                            </button>
                        )}
                    </div>
                </div>
            ))}
            <button type='button' className='self-start text-color4' onClick={() => setMedicamentos(ms => [...ms, { ...medVazio }])}>
                + Adicionar medicamento
            </button>

            <textarea className={inputClass} placeholder='Observações' value={observacoes} onChange={e => setObservacoes(e.target.value)} />
            <textarea className={inputClass} placeholder='Exames solicitados' value={exames} onChange={e => setExames(e.target.value)} />
            <input className={inputClass} type='number' min='0' placeholder='Atestado (dias de repouso)' value={atestado} onChange={e => setAtestado(e.target.value)} />

            {error && <p className='text-sm text-red-500'>{error}</p>}

            <div className='flex justify-end gap-2'>
                <button type='button' onClick={onCancel} disabled={saving} className='rounded-lg border border-gray-300 px-6 py-2 text-gray-500'>
                    Cancelar
                </button>
                <button type='submit' disabled={saving || !consultaId || !prontuarioId} className='rounded-lg bg-color4 px-6 py-2 font-medium text-white disabled:opacity-60'>
                    {saving ? 'Salvando...' : 'Salvar'}
                </button>
            </div>
        </form>
    );
}