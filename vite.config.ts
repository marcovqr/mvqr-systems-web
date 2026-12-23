
// import react from '@vitejs/plugin-react'
// import { defineConfig } from 'vite'

// // Configuración de Vite para MVQR Systems.
// export default defineConfig({

//     plugins: [react()],

//     // Configuración del sistema de vigilancia de archivos.
//     server: {
//         watch: {
//             // Evitar conflictos con archivos internos de Visual Studio.
//             ignored: ['**/.vs/**']
//         }
//     }

// })

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuracion de Vite para MVQR Systems.
export default defineConfig({

    plugins: [react()],

    // Configuracion del servidor de desarrollo.
    server: {

        // Proxy para conectar con el backend local.
        proxy: {
            '/api': {
                target: 'http://localhost:5266',
                changeOrigin: true
            }
        },

        watch: {
            // Evitar conflictos con archivos internos de Visual Studio.
            ignored: ['**/.vs/**']
        }
    }

})

