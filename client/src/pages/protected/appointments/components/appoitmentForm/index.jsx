import { useEffect, useRef, useState } from 'react';
import { useAuthenticated } from '../../../../../context/authContext';
import { GET, POST } from '../../../../../api/user';
import clsx from 'clsx';

const DAYS_OF_WEEK = [
    { value: 'domingo', label: 'Domingo' },
    { value: 'segunda', label: 'Segunda-feira' },
    { value: 'terça', label: 'Terça-feira' },
    { value: 'quarta', label: 'Quarta-feira' },
    { value: 'quinta', label: 'Quinta-feira' },
    { value: 'sexta', label: 'Sexta-feira' },
    { value: 'sábado', label: 'Sábado' },
];

const CONSULTATION_TYPES = [
    { value: 'online', label: 'Online' },
    { value: 'presencial', label: 'Presencial' },
];

function getMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function getTimeSlots(agendas) {
    const slots = new Set();

    agendas.forEach(({ start_time, end_time }) => {
        const end = getMinutes(end_time);
        for (let minutes = getMinutes(start_time); minutes < end; minutes += 30) {
            const hours = Math.floor(minutes / 60);
            const remainder = minutes % 60;
            slots.add(`${String(hours).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`);
        }
    });

    return [...slots].sort();
}

export default function AppoitmentForm({ setNewAppoitment }) {
    const [isClose, setClose] = useState(false);
    const [doctorsList, setDoctorsList] = useState(null);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [selectedType, setSelectedType] = useState('');
    const [selectedDay, setSelectedDay] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const { user } = useAuthenticated();
    const formRef = useRef(null);
    const selectedDoctorData = doctorsList?.find(doctor => String(doctor.id) === selectedDoctor);
    const doctorAgenda = Array.isArray(selectedDoctorData?.agenda) ? selectedDoctorData.agenda : [];
    const availableTypes = CONSULTATION_TYPES.filter(({ value }) => doctorAgenda.some(agenda => agenda.type === value));
    const typeAgenda = doctorAgenda.filter(agenda => agenda.type === selectedType);
    const availableDays = DAYS_OF_WEEK.filter(({ value }) => typeAgenda.some(agenda => agenda.date === value));
    const dayAgenda = typeAgenda.filter(agenda => agenda.date === selectedDay);
    const availableTimes = getTimeSlots(dayAgenda);
    const selectedAgenda = selectedTime
        ? dayAgenda.find(
              agenda =>
                  getMinutes(selectedTime) >= getMinutes(agenda.start_time) &&
                  getMinutes(selectedTime) < getMinutes(agenda.end_time),
          )
        : undefined;

    function handleAnimationEnd() {
        if (isClose) setNewAppoitment(false);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (selectedDoctor === '' || selectedType === '' || selectedDay === '' || !selectedAgenda) {
            alert('As informações não foram preenchidas');
            return;
        }

        try {
            const data = await POST('/api/appoitments', {
                patient_id: user?.id,
                medico_id: selectedDoctor,
                dia: selectedDay,
                hora: selectedTime,
                agenda_id: selectedAgenda.id,
            });
            if (data.status !== 200) throw new Error(data.detail);
            setClose(true);
        } catch (err) {
            alert(err.message);
        }
    }

    useEffect(() => {
        async function fetchDoctors() {
            try {
                const data = await GET('/api/doctors');
                if (data.status !== 200) throw new Error(data.detail);
                setDoctorsList(data);
            } catch (err) {
                alert(err.message);
            }
        }

        function handleClick(event) {
            if (!formRef.current?.contains(event.target)) setClose(true);
        }

        function handleKey(event) {
            if (event.key === 'Escape') setClose(true);
        }

        fetchDoctors();
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, []);

    return (
        <div
            className={clsx(
                'fixed inset-0 z-3 grid place-items-center bg-gray-800/20 backdrop-blur-sm',
                isClose ? 'animate-fade-out' : 'animate-fade-in',
            )}
            onAnimationEnd={handleAnimationEnd}
        >
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className='flex max-h-[90vh] w-xl flex-col gap-6 overflow-y-auto rounded-xl bg-white px-6 py-8 shadow-lg'
            >
                <h1 className='text-4xl font-semibold'>Nova consulta</h1>
                <div>
                    <label
                        htmlFor='doctor'
                        className='block text-lg'
                    >
                        Escolha um médico
                    </label>
                    <select
                        id='doctor'
                        className='h-12 w-full rounded-md bg-gray-50 px-4 outline-none'
                        value={selectedDoctor}
                        onChange={e => {
                            setSelectedDoctor(e.target.value);
                            setSelectedType('');
                            setSelectedDay('');
                            setSelectedTime('');
                        }}
                        required
                    >
                        <option value=''>Escolha um médico</option>
                        {doctorsList?.map(item => (
                            <option
                                key={item.id}
                                value={item.id}
                            >
                                {item.name}
                            </option>
                        ))}
                    </select>
                    {selectedDoctor && doctorAgenda.length === 0 && (
                        <p className='mt-2 text-sm text-gray-500'>Este médico ainda não possui horários disponíveis.</p>
                    )}
                </div>
                {selectedDoctor && (
                    <div>
                        <label
                            htmlFor='type'
                            className='block text-lg'
                        >
                            Tipo de consulta
                        </label>
                        <select
                            id='type'
                            value={selectedType}
                            onChange={e => {
                                setSelectedType(e.target.value);
                                setSelectedDay('');
                                setSelectedTime('');
                            }}
                            className='h-12 w-full rounded-md bg-gray-50 px-4 outline-none'
                            required
                            disabled={availableTypes.length === 0}
                        >
                            <option value=''>Escolha um tipo de consulta</option>
                            {availableTypes.map(({ value, label }) => (
                                <option
                                    key={value}
                                    value={value}
                                >
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                {selectedType && (
                    <div>
                        <label
                            htmlFor='day'
                            className='block text-lg'
                        >
                            Dia da semana
                        </label>
                        <select
                            id='day'
                            className='h-12 w-full rounded-md bg-gray-50 px-4 outline-none'
                            value={selectedDay}
                            onChange={e => {
                                setSelectedDay(e.target.value);
                                setSelectedTime('');
                            }}
                            required
                            disabled={availableDays.length === 0}
                        >
                            <option value=''>Escolha um dia da semana</option>
                            {availableDays.map(({ value, label }) => (
                                <option
                                    key={value}
                                    value={value}
                                >
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                {selectedDay && (
                    <div>
                        <label
                            htmlFor='time'
                            className='block text-lg'
                        >
                            Horários
                        </label>
                        <select
                            id='time'
                            className='h-12 w-full rounded-md bg-gray-50 px-4 outline-none'
                            value={selectedTime}
                            onChange={e => setSelectedTime(e.target.value)}
                            required
                            disabled={availableTimes.length === 0}
                        >
                            <option value=''>Escolha um horário</option>
                            {availableTimes.map(time => (
                                <option
                                    key={time}
                                    value={time}
                                >
                                    {time}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                <button className='h-12 cursor-pointer rounded-md bg-color4 text-lg font-medium text-white transition-all duration-200 hover:shadow-lg hover:shadow-color4/25'>
                    Agendar consulta
                </button>
            </form>
        </div>
    );
}
