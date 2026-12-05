import { useState, useEffect } from 'react';
import Header from '../../../components/header';
import ProtectedRoute from '../../../components/protectedRoute';
import Appointments from './components/appointments';
import Cards from './components/cards';
import Scheduling from './components/scheduling';
import Reminders from './components/reminders';
import History from './components/history';
import { GET } from '../../../api/user';

export default function HomeDoctor() {
    const [appointments, setAppoitments] = useState(null);

    useEffect(() => {
        GET('/api/appoitments')
            .then(data => {
                if (data.status !== 200) throw new Error(data.detail);
                setAppoitments(data);
            })
            .catch(err => console.log(err.message));
    }, []);

    return (
        <ProtectedRoute isPrivate={true}>
            <div className='min-h-full bg-[#FFF5F6] pt-3'>
                <Header />
                <main className='mx-auto mt-28 max-w-360 p-5'>
                    <Appointments appointments={appointments} />
                    <Cards />
                    <section className='mt-8 flex gap-8'>
                        <Scheduling />
                        <Reminders />
                        <History />
                    </section>
                </main>
            </div>
        </ProtectedRoute>
    );
}
