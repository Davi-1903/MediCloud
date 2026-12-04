import { IconCalendarWeek, IconClock, IconTrash, IconUserCircle } from '@tabler/icons-react';
import clsx from 'clsx';

const WEEKDAY = [
    { value: 'domingo', label: 'Domingo' },
    { value: 'segunda', label: 'Segunda-feira' },
    { value: 'terça', label: 'Terça-feira' },
    { value: 'quarta', label: 'Quarta-feira' },
    { value: 'quinta', label: 'Quinta-feira' },
    { value: 'sexta', label: 'Sexta-feira' },
    { value: 'sábado', label: 'Sábado' },
];

export default function AppoitmentCard({ id, data, hora, agenda, status, onDelete, isDeleting }) {
    function getColor(status) {
        const colors = {
            confirmado: 'text-[#3F9142] bg-[#3F9142]/25',
            pendente: 'text-[#B87A12] bg-[#B87A12]/25',
            negado: 'text-[#C85461] bg-[#C85461]/25',
        };
        return colors[status];
    }

    function formatarHora(horario) {
        const [horas, minutos] = horario.replace('Z', '').split(':');
        return `${horas}:${minutos}`;
    }

    function formatarData(created_at) {
        if (!created_at) return '--/--/----';
        const [year, month, day] = created_at.split('-').map(Number);
        const data = new Date(year, month - 1, day);
        if (Number.isNaN(data.getTime())) return '--/--/----';

        const formatador = new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
        return formatador.format(data);
    }

    function formatarDiaSemana(date) {
        return WEEKDAY.find(item => item.value === date)?.label || '';
    }

    return (
        <article className='flex items-center gap-3 rounded-3xl border-2 border-color3 p-3'>
            <div className='grid aspect-square max-h-21.5 max-w-21.5 flex-1 place-items-center rounded-xl bg-color2/15'>
                <IconCalendarWeek
                    size={36}
                    className='stroke-color4'
                />
            </div>
            <div className='md:min-w-32'>
                <h2 className='mb-2 text-xl font-semibold'>{formatarDiaSemana(agenda.date)}</h2>
                <span className='font-semibold text-black/60'>{formatarData(data)}</span>
            </div>
            <div>
                <div className='mb-2 flex gap-2'>
                    <IconClock
                        size={24}
                        className='stroke-color1'
                    />
                    <span className='font-medium'>{formatarHora(hora || agenda.start_time)}</span>
                </div>
                <div className='flex gap-2'>
                    <IconUserCircle
                        size={24}
                        className='stroke-color1'
                    />
                    <span className='font-medium'>Consulta {agenda.type[0].toUpperCase() + agenda.type.slice(1)}</span>
                </div>
            </div>
            <div className='ml-auto flex h-full items-center gap-4'>
                <span className={clsx('h-fit rounded-lg px-3 py-1 font-semibold', getColor(status))}>
                    {status[0].toUpperCase() + status.slice(1)}
                </span>
                <button
                    type='button'
                    aria-label='Apagar consulta'
                    title='Apagar consulta'
                    disabled={isDeleting}
                    onClick={() => onDelete(id)}
                    className='grid aspect-square h-21.5 w-21.5 flex-1 cursor-pointer place-items-center rounded-xl bg-color2/15 transition-all duration-75 hover:bg-color2/25 disabled:cursor-wait disabled:opacity-50'
                >
                    <IconTrash
                        size={28}
                        className='stroke-color2'
                    />
                </button>
            </div>
        </article>
    );
}
