document.addEventListener("DOMContentLoaded", function () {
    const button = document.querySelectorAll('.add-to-cart');
    const modal = document.querySelectorAll('.boton-modal');
    const modaloferta = document.querySelectorAll('.boton-ofertar');
    const precioahora = parseFloat(document.getElementById('Precioahora').innerText); 
    const error = document.getElementById('error');
    
    button.forEach(button => {
        button.addEventListener('click', function () {
            const idproducto = this.getAttribute('data-idproducto');
            
            fetch('/Newcarrito', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ idproducto }) // Enviar el idproducto al controlador
            })
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else {
                    throw new Error('Error al agregar al carrito');
                }
            })
            .then(data => {
                // Mostrar una alerta o mensaje de éxito
                Swal.fire({
                    title: data.alertTitle  ,
                    text: data.alertMessage,
                    icon: data.alertIcon,
                    showConfirmButton: false, 
                    timer: '2000' 
                });
            })
            .catch(error => {
                console.error('Error:', error);
                alert("Hubo un problema al agregar el producto al carrito.");
            });
        });
    });
    
    let valorSeleccionado = null;  // Variable global para almacenar el valor de la estrella seleccionada

    // Seleccionamos todas las estrellas
    const estrellas = document.querySelectorAll('.estrella');

    // Recorremos cada estrella y agregamos un evento de clic
    estrellas.forEach(estrella => {
        estrella.addEventListener('click', (e) => {
            // Obtenemos el valor de la estrella seleccionada
            valorSeleccionado = e.target.getAttribute('data-valor');
            
            // Mostramos el valor seleccionado en la consola o en el HTML
            document.getElementById('resultado').textContent = `Valor seleccionado: ${valorSeleccionado}`;
            
            console.log(valorSeleccionado);  // Mostramos el valor en la consola
        });
    });

    modal.forEach(button => {
        button.addEventListener('click', function () {
            const idproducto = this.getAttribute('productoid');
            const texto = document.getElementById("comentario").value;
            
            // Verificamos si el usuario ha seleccionado una estrella
            if (valorSeleccionado === null) {
                alert("Por favor selecciona una estrella.");
                return; // Detiene la ejecución si no se ha seleccionado una estrella
            }

            // Realizamos la solicitud fetch para enviar los datos
            fetch('/calificacion', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ idproducto, texto, valorSeleccionado }) // Enviar el idproducto, texto y valorSeleccionado al controlador
            })
            .then(response => {
                if (response.ok) {
                    return response.json();
                } else {
                    throw new Error('Error al agregar la calificación');
                }
            })
            .then(data => {
                // Mostrar una alerta o mensaje de éxito
                Swal.fire({
                    title: data.alertTitle,
                    text: data.alertMessage,
                    icon: data.alertIcon,
                    showConfirmButton: false,
                    timer: 2000
                }).then(() => {
                    window.location = '/producto/' + idproducto;
                });
            })
            .catch(error => {
                console.error('Error:', error);
                alert("Hubo un problema al enviar la calificación.");
            });
        });
    });

    modaloferta.forEach(button => {
        button.addEventListener('click', function () {
            const idproducto = this.getAttribute('productoidoferta');
            const cantidad = document.getElementById("cantidad").value;
            
            if (isNaN(precioahora)) {
                console.error('El precio actual no es un número válido.');
                return;
              }
          
              if (cantidad <= precioahora) {
                error.classList.remove('hidden');
                error.textContent = `La oferta debe ser mayor o igual a $${precioahora.toFixed(2)}.`;
              } else {
                //Esta todo bien, la oferta es mayor al numero
                

                // Realizamos la solicitud fetch para enviar los datos
                fetch('/puja', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ idproducto, cantidad }) // Enviar el idproducto, texto y valorSeleccionado al controlador
                })
                .then(response => {
                    if (response.ok) {
                        return response.json();
                    } else {
                        throw new Error('Error al agregar la calificación');
                    }
                })
                .then(data => {
                    // Mostrar una alerta o mensaje de éxito
                    Swal.fire({
                        title: data.alertTitle,
                        text: data.alertMessage,
                        icon: data.alertIcon,
                        showConfirmButton: false,
                        timer: 2000
                    }).then(() => {
                        window.location = '/producto/' + idproducto;
                    });
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert("Hubo un problema al enviar la calificación.");
                });
            error.classList.add('hidden');
            toggleModalOferta(false); 
            }
        });
    });

});
function toggleModalOferta(show) {
    const modal = document.getElementById('offerModal');
    modal.classList.toggle('hidden', !show);
}

//   function validateForm(event) {
//     event.preventDefault(); 
//     const amount = parseFloat(document.getElementById('cantidad').value); 
//     const precioahora = parseFloat(document.getElementById('Precioahora').innerText); 
//     const error = document.getElementById('error');
    
//     if (isNaN(precioahora)) {
//       console.error('El precio actual no es un número válido.');
//       return;
//     }

//     if (amount < precioahora) {
//       error.classList.remove('hidden');
//       error.textContent = `La oferta debe ser mayor o igual a $${precioahora.toFixed(2)}.`;
//     } else {
//         //Esta todo bien, la oferta es mayor al numero
//       error.classList.add('hidden');
//       toggleModalOferta(false); 
//     }
//   }