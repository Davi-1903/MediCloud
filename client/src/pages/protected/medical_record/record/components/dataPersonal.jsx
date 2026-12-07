import { useEffect, useState } from 'react';
import { GET, PATCH } from '../../../../../api/user';

const SANGUES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const inputClass = 'w-full rounded-md border border-gray-300 px-2 py-1 text-lg outline-color4';

function Field({ label, value, editing, children }) {
    return (
        <div className='w-full border-b border-gray-300 py-2'>
            <h3 className='text-gray-400'>{label}</h3>
            {editing ? (
                children
            ) : (
                <p className='text-lg'>
                    {value ?? <span className='text-sm text-gray-400'>NÃO INFORMADO</span>}
                </p>
            )}
        </div>
    );
}

export default function DataPersonal({ patientId }) {
    const [prontuario, setProntuario] = useState(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const canEdit = !patientId;

    useEffect(() => {
        let ignore = false;

        async function load() {
            try {
                const url = patientId ? `/api/prontuario/${patientId}` : `/api/prontuario`;
                const res = await GET(url);
                if (ignore) return;
                if (res.status !== 200) throw new Error(res.detail ?? `Erro ${res.status}`);
                setProntuario(res);
            } catch (err) {
                console.log(`Erro: ${err.message}`);
            }
        }

        load();
        return () => {
            ignore = true;
        };
    }, [patientId]);

    function startEditing() {
        const p = prontuario.patient;
        setForm({
            name: p.name ?? '',
            email: p.email ?? '',
            tel: p.tel ?? '',
            cpf: p.cpf ?? '',
            address: p.address ?? '',
            birth_date: p.birth_date ?? '',
            peso: prontuario.peso ?? '',
            altura: prontuario.altura ?? '',
            alergias: prontuario.alergias ?? '',
            sexo: prontuario.sexo ?? '',
            tipo_sanguineo: prontuario.tipo_sanguineo ?? '',
        });
        setError('');
        setEditing(true);
    }

    const set = campo => e => setForm(f => ({ ...f, [campo]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError('');

        const vazioNull = v => (v === '' ? null : v);
        const numeroOuNull = v => (v === '' ? null : Number(v));

        const body = {
            name: form.name.trim(),
            email: form.email.trim(),
            tel: vazioNull(form.tel),
            cpf: vazioNull(form.cpf),
            address: vazioNull(form.address),
            birth_date: vazioNull(form.birth_date),
            alergias: vazioNull(form.alergias),
            sexo: vazioNull(form.sexo),
            tipo_sanguineo: vazioNull(form.tipo_sanguineo),
            peso: numeroOuNull(form.peso),
            altura: numeroOuNull(form.altura),
        };

        try {
            const res = await PATCH('/api/prontuario', body);
            if (res.status !== 200) {
                setError(typeof res.detail === 'string' ? res.detail : 'Verifique os dados informados');
                return;
            }
            setProntuario(res);
            setEditing(false);
        } catch {
            setError('Não foi possível salvar. Tente novamente.');
        } finally {
            setSaving(false);
        }
    }

    if (prontuario === null) {
        return (
            <h1 className='py-10 text-center font-medium text-gray-400'>Não existe um prontuário cadastrado</h1>
        );
    }

    const p = prontuario.patient;

    return (
        <form onSubmit={handleSubmit} className='flex flex-col gap-3 px-10 py-5'>
            {canEdit && (
                <div className='flex justify-end gap-2'>
                    {editing ? (
                        <>
                            <button
                                type='button'
                                onClick={() => setEditing(false)}
                                disabled={saving}
                                className='rounded-lg border border-gray-300 px-6 py-2 text-gray-500'
                            >
                                Cancelar
                            </button>
                            <button
                                type='submit'
                                disabled={saving}
                                className='rounded-lg bg-color4 px-6 py-2 font-medium text-white disabled:opacity-60'
                            >
                                {saving ? 'Salvando...' : 'Salvar'}
                            </button>
                        </>
                    ) : (
                        <button
                            type='button'
                            onClick={startEditing}
                            className='rounded-lg border border-color1 bg-color3 px-8 py-2 font-medium text-color1'
                        >
                            Editar
                        </button>
                    )}
                </div>
            )}

            {error && <p className='text-sm text-red-500'>{error}</p>}

            <div className='flex w-full flex-col items-center justify-around gap-5 md:grid md:grid-cols-2'>
                <Field label='NOME' value={p.name} editing={editing}>
                    <input className={inputClass} required value={form.name} onChange={set('name')} />
                </Field>
                <Field label='PESO' value={prontuario.peso != null ? `${prontuario.peso} Kg` : null} editing={editing}>
                    <input className={inputClass} type='number' step='0.1' min='0' value={form.peso} onChange={set('peso')} />
                </Field>
                <Field label='E-MAIL' value={p.email} editing={editing}>
                    <input className={inputClass} type='email' required value={form.email} onChange={set('email')} />
                </Field>
                <Field label='ALTURA' value={prontuario.altura} editing={editing}>
                    <input className={inputClass} type='number' step='0.01' min='0' value={form.altura} onChange={set('altura')} />
                </Field>
                <Field label='ENDEREÇO' value={p.address} editing={editing}>
                    <input className={inputClass} maxLength={200} value={form.address} onChange={set('address')} />
                </Field>
                <Field label='ALERGIAS' value={prontuario.alergias} editing={editing}>
                    <input className={inputClass} value={form.alergias} onChange={set('alergias')} />
                </Field>
                <Field label='CPF' value={p.cpf} editing={editing}>
                    <input className={inputClass} maxLength={11} inputMode='numeric' value={form.cpf} onChange={set('cpf')} />
                </Field>
                <Field label='SEXO' value={prontuario.sexo} editing={editing}>
                    <select className={inputClass} value={form.sexo} onChange={set('sexo')}>
                        <option value=''>Não informado</option>
                        <option value='feminino'>Feminino</option>
                        <option value='masculino'>Masculino</option>
                    </select>
                </Field>
                <Field label='DATA DE NASCIMENTO' value={p.birth_date} editing={editing}>
                    <input className={inputClass} type='date' value={form.birth_date} onChange={set('birth_date')} />
                </Field>
                <Field label='TIPO SANGUÍNEO' value={prontuario.tipo_sanguineo} editing={editing}>
                    <select className={inputClass} value={form.tipo_sanguineo} onChange={set('tipo_sanguineo')}>
                        <option value=''>Não informado</option>
                        {SANGUES.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </Field>
                <Field label='TELEFONE' value={p.tel} editing={editing}>
                    <input className={inputClass} maxLength={11} inputMode='numeric' value={form.tel} onChange={set('tel')} />
                </Field>
            </div>
        </form>
    );
}