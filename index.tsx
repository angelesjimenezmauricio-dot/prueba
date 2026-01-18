
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

console.log("%c 🎱 SIG-BILLAR KERNEL BOOTING... ", "background: #2563eb; color: white; font-weight: bold; font-size: 14px;");

const container = document.getElementById('root');

if (container) {
  try {
    const root = createRoot(container);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log("Kernel: Aplicación montada con éxito.");
  } catch (err) {
    console.error("Kernel Mount Error:", err);
    alert("Error de montaje: " + err.message);
  }
} else {
  console.error("Kernel: Error fatal - El contenedor #root no existe.");
}
