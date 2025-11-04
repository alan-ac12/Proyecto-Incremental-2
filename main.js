
        // URL de la API de Formspree para guardar comentarios
        const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mgvpjlzj';
        
        
        // Array para almacenar los comentarios localmente
        let comentarios = [];
        /**
         * Función para cargar comentarios guardados desde localStorage
         * Se ejecuta al cargar la página para mostrar comentarios previos
         */
        function cargarComentarios() {
            // Obtiene los comentarios del almacenamiento local del navegador
            const comentariosGuardados = JSON.parse(localStorage.getItem('comentariosChimi') || '[]');
            comentarios = comentariosGuardados;
            mostrarComentarios();
        }

        /**
         * Función para mostrar comentarios en el DOM
         * Inserta dinámicamente los comentarios en la página web
         */
        function mostrarComentarios() {
            // Obtiene el contenedor donde se mostrarán los comentarios
            const listaComentarios = document.getElementById('listaComentarios');
            
            // Si no hay comentarios, muestra un mensaje
            if (comentarios.length === 0) {
                listaComentarios.innerHTML = '<p style="text-align: center; color: #666;">Aún no hay comentarios. ¡Sé el primero en comentar!</p>';
                return;
            }

            // Crea el HTML para cada comentario y lo inserta en el DOM
            // Crea una copia del array y la invierte para mostrar los más recientes primero
            const comentariosOrdenados = [...comentarios].reverse();
            
            listaComentarios.innerHTML = comentariosOrdenados.map(comentario => `
                <div class="comentario-item">
                    <div class="comentario-autor">👤 ${comentario.nombre}</div>
                    <div class="comentario-texto">${comentario.comentario}</div>
                    ${comentario.fecha ? `<div style="font-size: 12px; color: #999; margin-top: 8px;">📅 ${comentario.fecha}</div>` : ''}
                </div>
            `).join('');
        }

        /**
         * Función para guardar un comentario en localStorage
         * Almacena el comentario localmente en el navegador
         */
        function guardarComentarioLocal(datos) {
            // Agrega el nuevo comentario al array
            comentarios.push(datos);
            // Guarda el array actualizado en localStorage
            localStorage.setItem('comentariosChimi', JSON.stringify(comentarios));
            // Actualiza la visualización en la página
            mostrarComentarios();
        }

        
        /**
         * Event listener para el envío del formulario
         * Maneja el proceso de guardar comentarios usando async/await
         */
        document.getElementById('formularioComentarios').addEventListener('submit', async function(e) {
            // Previene el comportamiento por defecto del formulario (recargar la página)
            e.preventDefault();
            
            // Obtiene referencias a elementos del DOM
            const btnEnviar = document.getElementById('btnEnviar');
            const mensaje = document.getElementById('mensaje');
            
            // Deshabilita el botón mientras se procesa la solicitud
            btnEnviar.disabled = true;
            btnEnviar.textContent = 'Enviando...';
            
            // Recopila los datos del formulario en un objeto
            const formData = {
                nombre: document.getElementById('nombre').value,
                correo: document.getElementById('correo').value,
                comentario: document.getElementById('comentario').value,
                fecha: new Date().toLocaleString('es-DO')
            };

            try {
                // SOLICITUD A LA API CON FETCH Y ASYNC/AWAIT
                // Envía los datos a Formspree usando fetch()
                const response = await fetch(FORMSPREE_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                // PROCESAMIENTO DE LA RESPUESTA
                // Verifica si la respuesta fue exitosa
                if (response.ok) {
                    // Guarda el comentario localmente
                    guardarComentarioLocal(formData);
                    
                    // ===== INSERCIÓN EN EL DOM - MENSAJE DE ÉXITO =====
                    // Muestra un mensaje de éxito al usuario
                    mensaje.className = 'mensaje mensaje-exito';
                    mensaje.textContent = '¡Gracias por tu comentario! Se ha guardado exitosamente.';
                    mensaje.classList.remove('oculto');
                    
                    // Limpia los campos del formulario
                    document.getElementById('formularioComentarios').reset();
                    
                    // Oculta el mensaje después de 5 segundos
                    setTimeout(() => {
                        mensaje.classList.add('oculto');
                    }, 5000);
                } else {
                    // Si la respuesta no fue exitosa, lanza un error
                    throw new Error('Error al enviar');
                }
            } catch (error) {
                // ===== MANEJO DE ERRORES =====
                // Si ocurre un error en la conexión, guarda el comentario solo localmente
                console.error('Error al conectar con la API:', error);
                
                // Guarda el comentario localmente de todas formas
                guardarComentarioLocal(formData);
                
                //INSERCIÓN EN EL DOM - MENSAJE DE ERROR
                // Muestra un mensaje informando que se guardó localmente
                mensaje.className = 'mensaje mensaje-error';
                mensaje.textContent = 'Tu comentario se guardó localmente. Para configurar el envío por email, actualiza el endpoint de Formspree.';
                mensaje.classList.remove('oculto');
                
                // Limpia el formulario
                document.getElementById('formularioComentarios').reset();
                
                // Oculta el mensaje después de 7 segundos
                setTimeout(() => {
                    mensaje.classList.add('oculto');
                }, 7000);
            } finally {
                // Siempre se ejecuta, haya error o no
                btnEnviar.disabled = false;
                btnEnviar.textContent = 'Enviar Comentario';
            }
        });
        
        /**
         * Event listener que se ejecuta cuando la página termina de cargar
         * Inicializa los comentarios guardados
         */
        window.addEventListener('load', cargarComentarios);
   