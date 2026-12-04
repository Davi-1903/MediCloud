import { useState } from 'react';
import Footer from '../../../components/footer';
import Header from '../../../components/header';
import AppointmentsList from './components/appointmentsList';
import Introduction from './components/introduction';
import AppoitmentForm from './components/appoitmentForm';

export default function Appointements() {
    const [newAppoitment, setNewAppoitment] = useState(false);
    const [appointmentsVersion, setAppointmentsVersion] = useState(0);

    return (
        <div className='bg-color5'>
            {newAppoitment && (
                <AppoitmentForm
                    setNewAppoitment={setNewAppoitment}
                    onCreated={() => setAppointmentsVersion(version => version + 1)}
                />
            )}
            <Header />
            <main className='mx-auto min-h-svh max-w-360 px-3.5 pt-33'>
                <Introduction setNewAppoitment={setNewAppoitment} />
                <AppointmentsList refreshKey={appointmentsVersion} />
            </main>
            <Footer />
        </div>
    );
}
