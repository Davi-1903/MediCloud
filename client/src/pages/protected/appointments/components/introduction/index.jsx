export default function Introduction({ setNewAppoitment }) {
    return (
        <section className='mb-4 flex items-center justify-between rounded-3xl bg-white p-9 shadow-lg shadow-color2/15'>
            <div>
                <h1 className='mb-4 text-4xl font-semibold'>Agende uma consulta</h1>
                <h2 className='text-xl font-medium text-black/50'>
                    Selecione um médico, data e horário para a sua consulta
                </h2>
            </div>
            <button
                className='cursor-pointer rounded-xl bg-color4 px-4 py-3 text-xl text-white transition-all duration-200 hover:shadow-lg hover:shadow-color1/25'
                onClick={() => setNewAppoitment(true)}
            >
                Agendar consulta
            </button>
        </section>
    );
}
