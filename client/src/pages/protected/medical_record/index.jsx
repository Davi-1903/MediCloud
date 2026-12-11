import ProtectedRoute from '../../../components/protectedRoute';
import Filter from './filter';
import { useAuthenticated } from '../../../context/authContext';
import Record from './record';
import Header from '../../../components/header';
import { useState } from 'react';
import { IconArrowLeft } from '@tabler/icons-react';
import Footer from '../../../components/footer';

export default function MedicalRecord() {
    const { role, isLoading } = useAuthenticated();
    const [patient, setPatient] = useState(null);
    const isDoctor = role === 'doctor';

    if (isLoading) return null;

    return (
        <ProtectedRoute isPrivate={true}>
            <Header />
            <div className='flex h-full flex-col bg-color5 pt-25 pb-10'>
                <main className='flex flex-1 w-full flex-col items-center px-5 py-10 lg:px-60'>
                    {isDoctor ? (
                        patient ? (
                            <>
                                <div className='flex h-full w-full flex-col gap-5'>
                                    <div className='flex flex-col'>
                                        <button
                                            className='flex gap-2 text-gray-500'
                                            onClick={() => setPatient(null)}
                                        >
                                            <IconArrowLeft /> Voltar para prontuários
                                        </button>
                                        <h1 className='text-3xl font-medium'>
                                            Prontuário de{' '}
                                            {patient.name
                                                .toLowerCase()
                                                .split(' ')
                                                .map(palavra => palavra.charAt(0).toUpperCase() + palavra.slice(1))
                                                .join(' ')}
                                        </h1>
                                    </div>
                                    <Record patientId={patient.id} />
                                </div>
                            </>
                        ) : (
                            <>
                                <Filter onSelect={setPatient} />
                            </>
                        )
                    ) : (
                        <Record />
                    )}
                </main>
                <Footer />
            </div>
        </ProtectedRoute>
    );
}
