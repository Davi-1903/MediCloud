
import { Link } from 'react-router-dom';
import { useAuthenticated } from '../../../context/authContext';
import { HOME_BY_ROLE } from '../../../utils/roles';

export default function FooterPages() {
    const { isAuthenticated, role } = useAuthenticated();

    const links = isAuthenticated
        ? [
              { label: 'Página inicial', to: HOME_BY_ROLE[role] ?? '/' },
              { label: 'Agendar consultas', to: '/appointments' },
              { label: 'Consulta virtual', to: null }, 
              { label: 'Agendamentos', to: null },
              { label: 'Meu perfil', to: '/profile' },
          ]
        : [
              { label: 'Página inicial', to: '/' },
              { label: 'Agendar consultas', to: '/appointments' },
              { label: 'Consulta virtual', to: null },
              { label: 'Agendamentos', to: null },
              { label: 'Meu perfil', to: null },
          ];

    return (
        <article className='flex flex-col gap-6 p-12'>
            <h2 className='text-2xl font-semibold text-color2'>Páginas</h2>

            <ul>
                {links.map(link => (
                    <li key={link.label}>
                        {link.to ? (
                            <Link
                                to={link.to}
                                className='text-base text-color1 hover:underline'
                            >
                                {link.label}
                            </Link>
                        ) : (
                            <a className='text-base text-color1 hover:underline'>
                                {link.label}
                            </a>
                        )}
                    </li>
                ))}
            </ul>
        </article>
    );
}
