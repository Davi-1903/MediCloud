
import { Link } from 'react-router-dom';

export default function FooterFeatures() {
    return (
        <article className='flex flex-col gap-6 p-12'>
            <h2 className='text-2xl font-semibold text-color2'>
                Funcionalidades
            </h2>

            <ul>
                <li>
                    <Link
                        to='/appointments'
                        className='text-base text-color1 hover:underline'
                    >
                        Consultas virtuais
                    </Link>
                </li>

                <li>
                    <Link
                        to='/appointments'
                        className='text-base text-color1 hover:underline'
                    >
                        Consultas presenciais
                    </Link>
                </li>

                <li>
                    <Link
                        to='/prontuario'
                        className='text-base text-color1 hover:underline' //tem que ajeitar o footer dessa página
                    >
                        Visualizar exames 
                    </Link>
                </li>
            </ul>
        </article>
    );
}
