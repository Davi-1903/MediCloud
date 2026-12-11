export const ROLES = { ADMIN: 'administrator', DOCTOR: 'doctor', PATIENT: 'patient' };

export const HOME_BY_ROLE = {
    administrator: '/dash/admin',
    doctor: '/home/doctor',
    patient: '/home/patient',
};

export const NAV_BY_ROLE = {
    administrator: [{ label: 'Home', to: '/dash/admin' }],
    doctor: [
        { label: 'Home', to: '/home/doctor' },
        { label: 'Horários', to: '/schedule/doctor' },
        { label: 'Prontuários', to: '/prontuario' },
    ],
    patient: [
        { label: 'Home', to: '/home/patient'},
        { label: 'Agendamento', to: '/appointments' },
        { label: 'Prontuário', to: '/prontuario' },
    ],
};
