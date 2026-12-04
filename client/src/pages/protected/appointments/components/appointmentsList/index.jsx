import { useEffect, useState } from 'react';
import { DELETE, GET } from '../../../../../api/schedule';
import AppoitmentCard from '../appoitmentCard';

export default function AppointmentsList({ refreshKey }) {
    const [appoitments, setAppoitments] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        GET('/api/appoitments')
            .then(data => {
                if (data.status !== 200) throw new Error(data.detail);
                setAppoitments(data);
            })
            .catch(err => alert(err.message));
    }, [refreshKey]);

    async function handleDelete(id) {
        if (!window.confirm('Tem certeza de que deseja apagar esta consulta?')) return;

        setDeletingId(id);
        try {
            const data = await DELETE(`/api/appoitments/${id}`);
            if (data.status !== 200) throw new Error(data.detail);
            setAppoitments(current => current.filter(appointment => appointment.id !== id));
        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <section className='rounded-3xl bg-white p-9 shadow-lg shadow-color2/15'>
            <h2 className='text-2xl font-semibold'>Consultas agendadas</h2>
            {appoitments?.length > 0 ? (
                <div className='mt-4 flex flex-col gap-4'>
                    {appoitments.map((item, idx) => (
                        <AppoitmentCard
                            key={item.id ?? idx}
                            {...item}
                            onDelete={handleDelete}
                            isDeleting={deletingId === item.id}
                        />
                    ))}
                </div>
            ) : (
                <p className='mt-4 text-center text-lg font-semibold text-black/50'>
                    Nenhuma consulta agendada atualmente
                </p>
            )}
        </section>
    );
}
