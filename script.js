/* =====================================================================
   script.js — Registro de estudiantes en la tabla
   Mejoras frente a la versión anterior:
   1. textContent en vez de innerHTML: si alguien escribe código HTML
      en el nombre, se muestra como texto y NO se ejecuta (evita XSS).
   2. El ID siguiente se calcula leyendo la tabla, no con un número fijo.
   3. Mensaje en pantalla (role="status") en vez de alert(), que bloquea
      la página y es molesto en celular.
   4. Todo el código vive dentro de una función para no ensuciar el
      ámbito global.
   ===================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- Menú hamburguesa ----------
       Va ANTES del formulario y con su propio "if" para que ninguna de las
       dos funciones dependa de la otra. */
    const botonMenu = document.querySelector('.menu-boton');
    const menu = document.querySelector('#menu-principal');

    if (botonMenu && menu) {
        // Una sola función cambia las dos cosas que deben ir siempre sincronizadas:
        // el atributo ARIA (para lectores de pantalla) y la clase CSS (para lo visual).
        const alternarMenu = (abrir) => {
            botonMenu.setAttribute('aria-expanded', String(abrir));
            menu.classList.toggle('abierto', abrir);
        };

        botonMenu.addEventListener('click', () => {
            alternarMenu(botonMenu.getAttribute('aria-expanded') !== 'true');
        });

        // Al tocar un enlace, el menú se cierra para dejar ver la sección.
        menu.addEventListener('click', (evento) => {
            if (evento.target.closest('a')) alternarMenu(false);
        });

        // Escape cierra el menú y devuelve el foco al botón (patrón de accesibilidad estándar).
        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape' && menu.classList.contains('abierto')) {
                alternarMenu(false);
                botonMenu.focus();
            }
        });

        // Si se gira el celular o se agranda la ventana hasta escritorio, se reinicia el estado.
        window.matchMedia('(min-width: 700px)').addEventListener('change', (consulta) => {
            if (consulta.matches) alternarMenu(false);
        });
    }

    /* ---------- Formulario y tabla ---------- */
    const formulario = document.querySelector('#formulario-registro');
    const cuerpoTabla = document.querySelector('#tabla-estudiantes');
    const mensaje = document.querySelector('#mensaje-estado');

    // Si falta algún elemento, salimos sin romper el resto de la página.
    if (!formulario || !cuerpoTabla || !mensaje) return;

    // Último ID = el mayor número de la primera columna (o 0 si la tabla está vacía).
    const obtenerUltimoId = () => {
        const ids = Array.from(cuerpoTabla.rows, (fila) => Number(fila.cells[0].textContent));
        return Math.max(0, ...ids.filter(Number.isFinite));
    };

    let ultimoId = obtenerUltimoId();

    // Crea una celda <td> con texto seguro.
    const crearCelda = (texto) => {
        const celda = document.createElement('td');
        celda.textContent = texto;
        return celda;
    };

    const mostrarMensaje = (texto, esError = false) => {
        mensaje.textContent = texto;
        mensaje.classList.toggle('error', esError);
    };

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault(); // evita recargar la página

        const nombre = formulario.elements['nombre_completo'].value.trim();
        const email = formulario.elements['email'].value.trim();
        const selectCurso = formulario.elements['curso'];
        const curso = selectCurso.options[selectCurso.selectedIndex].text;

        // "required" ya valida, pero un nombre de solo espacios pasaría; lo revisamos.
        if (!nombre) {
            mostrarMensaje('Escribe tu nombre completo.', true);
            formulario.elements['nombre_completo'].focus();
            return;
        }

        ultimoId += 1;

        const fila = document.createElement('tr');
        fila.append(
            crearCelda(ultimoId),
            crearCelda(nombre),
            crearCelda(email),
            crearCelda(curso),
            crearCelda('Activo')
        );
        cuerpoTabla.appendChild(fila);

        formulario.reset();
        mostrarMensaje(`¡${nombre} fue registrado con éxito!`);
    });
});
