
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuración de Vite para MVQR Systems.
export default defineConfig({

    plugins: [react()],

    // Configuración del sistema de vigilancia de archivos.
    server: {
        watch: {
            // Evitar conflictos con archivos internos de Visual Studio.
            ignored: ['**/.vs/**']
        }
    }

})
