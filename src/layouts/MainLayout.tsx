
import { Outlet } from 'react-router'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import './MainLayout.css'
function MainLayout() {
    return (
        <div className= "app-layout" >

        {/* Menú lateral de navegación */ }
        < Sidebar />

        {/* Área principal de trabajo */ }
        < div className = "app-main" >

        {/* Encabezado general */ }
            < Header />

        {/* Aquí se mostrarán los diferentes módulos */ }
            < main className = "app-content" >
                <Outlet />
                </main>

                </div>

                </div>
    )
}

export default MainLayout
