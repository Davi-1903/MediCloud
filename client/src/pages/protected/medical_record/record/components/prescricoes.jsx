import { useEffect, useState } from 'react';
import { GET } from '../../../../../api/user';
import { useAuthenticated } from '../../../../../context/authContext';
import NewPrescricao from './newPrescricao';

export default function Prescricoes({ patientId }) {
    const [prescricoes, setPrescricoes] = useState(null);
    const { role } = useAuthenticated();
    const isDoctor = role === 'doctor' && !!patientId;
    const [creating, setCreating] = useState(false);
    const [reload, setReload] = useState(0);

    useEffect(() => {
        let ignore = false;

        async function load() {
            try {
                const url = patientId ? `/api/prescricoes/${patientId}` : `/api/prescricoes/`;
                const res = await GET(url);
                if (ignore) return;
                if (res.status !== 200) throw new Error(res.detail ?? `Erro: ${res.status}`);
                setPrescricoes(res);
            } catch (err) {
                console.log(`Erro: ${err.message}`);
                return;
            }
        }

        load();
        return () => {
            ignore = true;
        };
    }, [patientId, reload]);

    return (
        <div className='flex h-full w-full flex-col gap-5 px-5 py-10 md:gap-5 md:px-15'>
            {isDoctor && !creating && (
                <button
                    onClick={() => setCreating(true)}
                    className='w-fit rounded-lg border border-color1 bg-color3 px-3 py-2 font-medium text-color1'
                >
                    Nova prescrição
                </button>
            )}

            {!creating ? (
                <>
                    {prescricoes === null ? (
                        <h1 className='text-center font-medium text-gray-400'>Não existem prescrições cadastradas</h1>
                    ) : (
                        prescricoes.map(p => (
                            <div
                                key={p.id}
                                className='flex flex-col gap-2 rounded-2xl border border-gray-300 p-5'
                            >
                                {p.prescricao_medicamentos.map(m => (
                                    <>
                                        <span className='flex items-center justify-between'>
                                            <h1 className='text-xl font-medium'>{m.medicamento}</h1>
                                        </span>
                                        <div className='flex justify-between px-3'>
                                            <p className='text-center text-gray-400'>
                                                Via: <br />
                                                <span className='text-gray-500'>{m.via}</span>
                                            </p>
                                            <p className='text-center text-gray-400'>
                                                Posologia: <br />
                                                <span className='text-gray-500'>{m.posologia}</span>
                                            </p>
                                            <p className='text-center text-gray-400'>
                                                Duração: <br />
                                                <span className='text-gray-500'>{m.duracao}</span>
                                            </p>
                                        </div>
                                    </>
                                ))}
                                <p className='text-md font-medium'>
                                    Observações: <span className='font-normal'>{p.observacoes}</span>
                                </p>
                                <p className='text-md font-medium'>
                                    Exames solicitados: <span className='font-normal'>{p.exames}</span>
                                </p>
                                <p className='text-right text-sm text-gray-400'>Emissão: {p.consulta.data}</p>
                            </div>
                        ))
                    )}
                </>
            ) : isDoctor ? (
                <NewPrescricao
                    patientId={patientId}
                    consultasPrescricao={(prescricoes ?? []).map(p => p.consulta.id)}
                    onCancel={() => setCreating(false)}
                    onCreated={() => {
                        setCreating(false);
                        setReload(r => r + 1);
                    }}
                />
            ) : (
                <h1>Você não tem permissão para criar a prescrição</h1>
            )}
        </div>
    );
}
