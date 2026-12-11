import { useEffect, useRef, useState } from 'react';
import { GET, POST } from '../../../../../api/user';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const WEEKDAY_LABELS = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado',
];

const CONSULTATION_TYPES = [
    { value: 'online', label: 'Online' },
    { value: 'presencial', label: 'Presencial' },
];

function getWeekday(date) {
    if (!date) return null;
    const [year, month, day] = date.split('-').map(Number);
    return WEEKDAYS[new Date(year, month - 1, day).getDay()];
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export default function AppoitmentForm({ setNewAppoitment, onCreated }) {
    const [isClose, setClose] = useState(false);
    const navigate = useNavigate();
    const [doctorsList, setDoctorsList] = useState(null);
    const [selectedDoctor, setSelectedDoctor] = useState('');
    const [selectedType, setSelectedType] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [availableTimes, setAvailableTimes] = useState([]);
    const [availabilityRequestKey, setAvailabilityRequestKey] = useState(null);
    const formRef = useRef(null);
    const selectedDoctorData = doctorsList?.find(doctor => String(doctor.id) === selectedDoctor);
    const doctorAgenda = Array.isArray(selectedDoctorData?.agenda) ? selectedDoctorData.agenda : [];
    const availableTypes = CONSULTATION_TYPES.filter(({ value }) => doctorAgenda.some(agenda => agenda.type === value));
    const typeAgenda = doctorAgenda.filter(agenda => agenda.type === selectedType);
    const availableWeekdays = WEEKDAYS.filter(day => typeAgenda.some(agenda => agenda.date === day));
    const selectedWeekday = getWeekday(selectedDate);
    const dayAgenda = typeAgenda.filter(agenda => agenda.date === selectedWeekday);
    const isDateAvailable = dayAgenda.length > 0;
    const availabilityKey =
        selectedDoctor && selectedType && selectedDate && isDateAvailable
            ? `${selectedDoctor}:${selectedType}:${selectedDate}`
            : '';
    const isLoadingTimes = Boolean(availabilityKey && availabilityRequestKey !== availabilityKey);
    const selectedAgenda = availableTimes.find(slot => slot.hora.slice(0, 5) === selectedTime);

    function handleAnimationEnd() {
        if (isClose) setNewAppoitment(false);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (selectedDoctor === '' || selectedType === '' || selectedDate === '' || !selectedAgenda) {
            alert('As informações não foram preenchidas');
            return;
        }

        const doctorName = selectedDoctorData?.name || 'o médico selecionado';
        const consultationType = CONSULTATION_TYPES.find(({ value }) => value === selectedType)?.label;
        const [year, month, day] = selectedDate.split('-').map(Number);
        const formattedDate = new Intl.DateTimeFormat('pt-BR').format(new Date(year, month - 1, day));
        const confirmation = `Confirma o agendamento da consulta ${consultationType} com ${doctorName} para ${formattedDate} às ${selectedTime}?`;
        if (!window.confirm(confirmation)) return;

        try {
            const data = await POST('/api/appoitments', {
                medico_id: selectedDoctor,
                data: selectedDate,
                hora: selectedTime,
                agenda_id: selectedAgenda.agenda_id,
            });
            if (data.status !== 200) {
                if (data.detail?.code === 'INCOMPLETE_REGISTRATION') {
                    alert(data.detail?.message);
                    navigate('/prontuario', { state: { completeRegistration: true } });
                    return;
                }
                throw new Error(typeof data.detail === 'string' ? data.detail : 'Não foi possível agendar');
            }
            onCreated();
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

    useEffect(() => {
        if (!selectedDoctor || !selectedType || !selectedDate || !isDateAvailable) {
            return;
        }

        let isActive = true;
        async function fetchAvailableTimes() {
            try {
                const params = new URLSearchParams({
                    doctor_id: selectedDoctor,
                    data: selectedDate,
                    type: selectedType,
                });
                const data = await GET(`/api/appoitments/availability?${params}`);
                if (data.status !== 200) throw new Error(data.detail);
                if (isActive) {
                    setAvailableTimes(data);
                    setAvailabilityRequestKey(availabilityKey);
                }
            } catch (err) {
                if (isActive) {
                    setAvailableTimes([]);
                    setAvailabilityRequestKey(availabilityKey);
                    alert(err.message);
                }
            }
        }

        fetchAvailableTimes();
        return () => {
            isActive = false;
        };
    }, [selectedDoctor, selectedType, selectedDate, isDateAvailable, availabilityKey]);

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
                            setSelectedDate('');
                            setSelectedTime('');
                            setAvailableTimes([]);
                            setAvailabilityRequestKey(null);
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
                                setSelectedDate('');
                                setSelectedTime('');
                                setAvailableTimes([]);
                                setAvailabilityRequestKey(null);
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
                            htmlFor='date'
                            className='block text-lg'
                        >
                            Data da consulta
                        </label>
                        <input
                            id='date'
                            type='date'
                            min={getTodayDate()}
                            className='h-12 w-full rounded-md bg-gray-50 px-4 outline-none'
                            value={selectedDate}
                            onChange={e => {
                                setSelectedDate(e.target.value);
                                setSelectedTime('');
                                setAvailableTimes([]);
                                setAvailabilityRequestKey(null);
                            }}
                            required
                        />
                        {availableWeekdays.length > 0 && (
                            <p className='mt-2 text-sm text-gray-500'>
                                Dias de atendimento:{' '}
                                {availableWeekdays.map(day => WEEKDAY_LABELS[WEEKDAYS.indexOf(day)]).join(', ')}
                            </p>
                        )}
                        {selectedDate && !isDateAvailable && (
                            <p className='mt-2 text-sm text-gray-500'>
                                Este médico não atende neste dia da semana. Escolha outra data.
                            </p>
                        )}
                    </div>
                )}
                {selectedDate && isDateAvailable && (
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
                            disabled={isLoadingTimes || availableTimes.length === 0}
                        >
                            <option value=''>{isLoadingTimes ? 'Carregando horários...' : 'Escolha um horário'}</option>
                            {availableTimes.map(slot => (
                                <option
                                    key={`${slot.hora}-${slot.agenda_id}`}
                                    value={slot.hora.slice(0, 5)}
                                >
                                    {slot.hora.slice(0, 5)}
                                </option>
                            ))}
                        </select>
                        {!isLoadingTimes && availableTimes.length === 0 && (
                            <p className='mt-2 text-sm text-gray-500'>Não há horários disponíveis nesta data.</p>
                        )}
                    </div>
                )}
                <button className='h-12 cursor-pointer rounded-md bg-color4 text-lg font-medium text-white transition-all duration-200 hover:shadow-lg hover:shadow-color4/25'>
                    Agendar consulta
                </button>
            </form>
        </div>
    );
}
