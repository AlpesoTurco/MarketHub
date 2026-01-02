const express = require('express');
const forms = express();
const { client } = require('./database/db');
const connections = require ('./database/db');
const bcrypt = require('bcryptjs');
const { rows } = require('pg/lib/defaults');




forms.post('/pago', async (req, res) => {
    const Id = numeroAleatorioGrande();
    const Yo = req.session.idusuario;
    const estado = 'Comprado';
    const cantidad = 1;
    const impuesto = 10;
    const descuento = 0;
    const idticket = req.body.idticket;

    const numero = req.body.numeros;
    const nombre = req.body.nombre;
    const fechavencimiento = req.body.fechavencimiento;
    const cvv = req.body.cvv;
    const totalmas = req.body.totalmas ? parseFloat(req.body.totalmas) : null;
    const totalmenos = req.body.totalmenos ? parseFloat(req.body.totalmenos) : null;

    const total = totalmas !== null ? totalmas : (totalmenos !== null ? totalmenos : 0);

    console.log({ numero, nombre, fechavencimiento, cvv, totalmas, totalmenos, total });

    try {
        const querymonto = `INSERT INTO transacciones (idtransaccion, idcomprador, monto, estado) VALUES ($1, $2, $3, $4);`;
        const valuesmonto = [Id, Yo, total, estado];
        const resultmonto = await client.query(querymonto, valuesmonto);

        if (resultmonto.rowCount > 0) {

            const queryproductos = `
                SELECT * FROM carrito
                INNER JOIN productos ON idproducto = idproductofk
                INNER JOIN usuarios AS u ON u.idusuario = idusuariofk
                INNER JOIN imagenesproductos ON idproductofk = producto
                LEFT JOIN subastas AS s ON s.idproducto = productos.idproducto
                WHERE 
                    (idusuariofk = $1 AND esprincipal = true AND carrito.estado = 'activo' AND tipo = 'false') 
                    OR (
                        s.montopuja = (
                            SELECT MAX(s1.montopuja)
                            FROM subastas AS s1
                            WHERE s1.idproducto = s.idproducto
                        )
                        AND finalsubasta < NOW() 
                        AND s.idusuario = $2 
                        AND idusuariofk = $3 
                        AND esprincipal = true
                    );
            `;
            const valuesproductos = [Yo, Yo, Yo];
            const resultproductos = await client.query(queryproductos, valuesproductos);

            if (resultproductos.rowCount > 0) {
                const errores = [];
                for (const row of resultproductos.rows) {
                    if (!row.idproductofk || !row.precioahora) {
                        console.error('Datos incompletos:', row);
                        errores.push(`Datos incompletos para producto: ${row.idproductofk}`);
                        continue;
                    }
                    // Agregamos la informacion en la tabla 
                    const insertQuery = `
                        INSERT INTO detalletransacciones (idtransaccion, idproducto, cantidad, preciounitario, subtotal, impuesto, descuento, total)
                        VALUES ($1, $2, $3, $4, $5, $6, $7, $8);
                    `;
                    const insertValues = [Id, row.idproductofk, cantidad, row.precioahora, row.precioahora, impuesto, descuento, total];

                    try {
                        const insertresult = await client.query(insertQuery, insertValues);
                        if (insertresult.rowCount === 0) {
                            errores.push(`No se pudo insertar el producto: ${row.idproductofk}`);
                        }
                    } catch (error) {
                        errores.push(`Error al insertar producto ${row.idproductofk}: ${error.message}`);
                    }
                    const comprado = 'camprado';
                    const activo = 'activo';

                    //Damos como comprado cada producto
                    const compradoQuery = `
                        UPDATE carrito SET estado = $1 WHERE idusuariofk = $2 AND estado = $3 AND idproductofk = $4;
                    `;
                    const compradoValues = [comprado, Yo, activo, row.idproductofk];

                    try {
                        const campradoresult = await client.query(compradoQuery, compradoValues);
                        if (campradoresult.rowCount === 0) {
                            errores.push(`No se pudo poner como comprado este producto: ${row.idproductofk}`);
                        }
                    } catch (error) {
                        errores.push(`Error al poner como comprado este producto ${row.idproductofk}: ${error.message}`);
                    }

                    
                }
                
                if (errores.length > 0) {
                    console.error('Errores encontrados:', errores);
                } else {
                    res.json({
                        alert: true,
                        alertTitle: "Tu compra ha sido exitosa!",
                        alertMessage: "Disfruta de tus compras",
                        alertIcon: "success",
                        redirect: `/ticket/${Id}`
                    }); 
                }
                
                

                
            } else {
                res.status(404).json({ message: 'No se encontraron productos para procesar' });
            }
        } else {
            res.status(500).json({ message: 'Error al insertar la transacción' });
        }
    } catch (err) {
        console.error('Error al ejecutar la consulta:', err);
        res.status(500).json({ message: 'Error al procesar la solicitud', error: err.message });
    }
});




forms.post('/puja', async (req, res) => {
    const Id = numeroAleatorioGrande();
    const usuario = req.session.idusuario;
    const producto = req.body.idproducto; 
    const monto = req.body.cantidad;
    const tipo = 'Nueva Puja';
    //Pruebas
    const idcarrito = numeroAleatorioGrande();
    const idusuario = req.session.idusuario;
    const idproducto = req.body.idproducto; // Recibe el idproducto desde AJAX
    const cantidad = 1;
    const estado = 'activo';
    const visto = false;

    
    
    

    try {
        const queryCheckUser = 'SELECT * FROM carrito WHERE idusuariofk = $1 AND idproductofk =  $2;';
        const valuesCheckUser = [usuario, producto]; // Usua es el nombre de usuario
        const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

        if (resultCheckUser.rowCount > 0) {
            const queryInsertUser = `INSERT INTO subastas (idsubasta, idproducto, idusuario, montopuja) 
                VALUES ($1, $2, $3, $4);`;
            const valuesInsertUser = [Id, producto, usuario, monto];
            const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

            if (resultInsertUser.rowCount > 0) {
                const querymonto = `UPDATE productos SET precioahora = $1 WHERE idproducto = $2;`;
                const valuesmonto = [monto, producto];
                const resultmonto = await client.query(querymonto, valuesmonto);

                if (resultmonto.rowCount > 0) {
                    res.json({
                        alert: true,
                        alertTitle: "Oferta agregada!",
                        alertMessage: "Ahora tu lideras esta subasta",
                        alertIcon: "success"
                    });            
                    console.error('todo bien')
                } else {
                    res.status(500).json({ message: 'Error al insertar los datos' });
                }
            } else {
                res.status(500).json({ message: 'Error al insertar los datos' });
            }
        } else {
            const queryInsertUser = 'INSERT INTO carrito (idcarrito, idusuariofk, idproductofk, cantidad, estado) VALUES ($1, $2, $3, $4, $5)';
            const valuesInsertUser = [idcarrito, idusuario, idproducto, cantidad, estado];
            const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

            if (resultInsertUser.rowCount > 0) {
                const queryInsertUser = `INSERT INTO subastas (idsubasta, idproducto, idusuario, montopuja) 
                    VALUES ($1, $2, $3, $4);`;
                const valuesInsertUser = [Id, producto, usuario, monto];
                const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

                if (resultInsertUser.rowCount > 0) {
                    const querymonto = `UPDATE productos SET precioahora = $1 WHERE idproducto = $2;`;
                    const valuesmonto = [monto, producto];
                    const resultmonto = await client.query(querymonto, valuesmonto);

                    if (resultmonto.rowCount > 0) {
                        res.json({
                            alert: true,
                            alertTitle: "Oferta agregada!",
                            alertMessage: "Ahora tu lideras esta subasta",
                            alertIcon: "success"
                        });            
                        console.error('todo bien')
                    } else {
                        res.status(500).json({ message: 'Error al insertar los datos' });
                    }
                } else {
                    res.status(500).json({ message: 'Error al insertar los datos' });
                }
            } else {
                res.status(500).json({ message: 'Error al insertar los datos' });
            }
        }
    
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).json({ message: 'Error al insertar los datos: ' + err });
    }
    //Fin de pruebas





    

    // try {
    //     const queryInsertUser = `INSERT INTO subastas (idsubasta, idproducto, idusuario, montopuja) 
    //         VALUES ($1, $2, $3, $4);`;
    //     const valuesInsertUser = [Id, producto, usuario, monto];
    //     const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

    //     if (resultInsertUser.rowCount > 0) {
    //         const querymonto = `UPDATE productos SET precioahora = $1 WHERE idproducto = $2;`;
    //         const valuesmonto = [monto, producto];
    //         const resultmonto = await client.query(querymonto, valuesmonto);

    //         if (resultmonto.rowCount > 0) {
    //             res.json({
    //                 alert: true,
    //                 alertTitle: "Oferta agregada!",
    //                 alertMessage: "Ahora tu lideras esta subasta",
    //                 alertIcon: "success"
    //             });            
    //             console.error('todo bien')
    //         } else {
    //             res.status(500).json({ message: 'Error al insertar los datos' });
    //         }
    //     } else {
    //         res.status(500).json({ message: 'Error al insertar los datos' });
    //     }
    
    // } catch (err) {
    //     console.error('Error al ejecutar la consulta', err);
    //     res.status(500).json({ message: 'Error al insertar los datos: ' + err });
    // }
});

forms.post('/Newmensaje', async (req, res) => {
    const { producto, receptor } = req.body;  // Recibir el mensaje
    const idmensaje = numeroAleatorioGrande();
    const contenido = producto;
    const Yo = req.session.idusuario; // Aquí debes colocar el ID del remitente
    const recep = receptor; // Aquí debes colocar el ID del receptor
    const visto = false;
    const tipo = 'Mensaje';


    try {
        //Notificacion del mensaje
         // Notificación del mensaje
        const querymen = `INSERT INTO notificaciones (idnotificacion, idusuario, tipo, mensaje, leido, usuariocorresponsal)
        VALUES ($1, $2, $3, $4, $5, $6);`; // Eliminé el 4 incorrecto
        const valuesmen = [idmensaje, Yo, tipo, contenido, visto, recep];
        const notimensaje = await client.query(querymen, valuesmen);

        if (notimensaje.rowCount > 0) {
            console.log('Mensaje enviado');
        } else {
            console.log('No enviado');
        }

        //mensaje
        const queryInsertUser = 'INSERT INTO mensajes (idmensaje, idremitente, idreceptor, contenido, leido) VALUES ($1, $2, $3, $4, $5);';
        const valuesInsertUser = [idmensaje, Yo, recep, contenido, visto];
        const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

        if (resultInsertUser.rowCount > 0) {
            console.log('Mensaje enviado');
            res.status(200).json({ success: true });
        } else {
            res.status(500).json({ success: false, error: 'Error al insertar los datos' });
        }

        
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).json({ success: false, error: err.message });
    }
});




//login
forms.post('/login-form', async (req, res) => {
    const Usuario = req.body.first_name;
    const pass = req.body.password;

    try {
        // Notificaciones();
        //Notificaciones
        const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
        const valuesnotifi = [req.session.idusuario];
        const resnotifi = await client.query(querynotifi, valuesnotifi);
        if (resnotifi.rowCount > 0) {
            req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
        } else {
            req.session.numnoti = 0; // Si no hay resultados, asigna 0
        }

        // Hacer la consulta en la base de datos solo con el nombre de usuario
        const queryCheckUser = 'SELECT * FROM usuarios WHERE nomusuario = $1 LIMIT 1';
        const valuesCheckUser = [Usuario];
        const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

        // Verificar si el usuario existe
        if (resultCheckUser.rowCount > 0) {
            const user = resultCheckUser.rows[0];
            const hashedPassword = user.contrasena; // El hash de la base de datos

            // Comparar la contraseña ingresada con el hash almacenado
            const isMatch = await bcrypt.compare(pass, hashedPassword);
            
            if (isMatch) {
                req.session.loggedin = true;
                req.session.usuario = user.nombre + ' ' + user.apellido;
                req.session.correo = user.correo;
                req.session.idusuario = user.idusuario;
                //Varaibles para pasar datos
                req.session.productos = 0;
                req.session.impuestos = 0;
                req.session.total = 0;
                res.render('login', {
                    pag: 'login',
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    correo: req.session.correo,
                    noti: req.session.numnoti,
                    alert: true,
                    alertTitle: "¡Bienvenido " + user.nombre + "!",
                    alertMessage: "Disfruta tu estancia aquí",
                    alertIcon: "success",
                    showConfirmButton: false,
                    timer: 2000,
                    ruta: ''
                });
            } else {
                res.render('login', {
                    alert: true,
                    alertTitle: "Login incorrecto",
                    alertMessage: "Tu usuario o contraseña no son correctos",
                    alertIcon: "error",
                    showConfirmButton: false,
                    pag: 'Usuarios',
                    timer: 2000,
                    ruta: 'login'
                });
            }
        } else {
            try {
                // Hacer la consulta en la base de datos solo con el nombre de usuario
                const queryCheckUser = 'SELECT * FROM usuarios WHERE correo = $1 LIMIT 1';
                const valuesCheckUser = [Usuario];
                const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);
        
                // Verificar si el usuario existe
                if (resultCheckUser.rowCount > 0) {
                    const user = resultCheckUser.rows[0];
                    const hashedPassword = user.contrasena; // El hash de la base de datos
        
                    // Comparar la contraseña ingresada con el hash almacenado
                    const isMatch = await bcrypt.compare(pass, hashedPassword);
        
                    if (isMatch) {
                        req.session.loggedin = true;
                        req.session.usuario = user.nombre + ' ' + user.apellido;
                        req.session.correo = user.correo;
                        req.session.idusuario = user.idusuario;
                        //Variables para pasar datos
                        req.session.productos = 0;
                        req.session.impuestos = 0;
                        req.session.total = 0;
                        res.render('login', {
                            inicio: true,
                            pag: 'login',
                            nombre: req.session.usuario,
                            session: req.session.loggedin,
                            noti: req.session.numnoti,
                            correo: req.session.correo,
                            alert: true,
                            alertTitle: "¡Bienvenido " + user.nombre + "!",
                            alertMessage: "Disfruta tu estancia aquí",
                            alertIcon: "success",
                            showConfirmButton: false,
                            timer: 2000,
                            ruta: ''
                        });
                    } else {
                        res.render('login', {
                            alert: true,
                            alertTitle: "Login incorrecto",
                            alertMessage: "Tu usuario o contraseña no son correctos",
                            alertIcon: "error",
                            showConfirmButton: false,
                            pag: 'Usuarios',
                            timer: 2000,
                            ruta: 'login'
                        });
                    }
                } else {
                    res.render('login', {
                        alert: true,
                        alertTitle: "Login incorrecto",
                        alertMessage: "Usuario no encontrado",
                        alertIcon: "error",
                        showConfirmButton: false,
                        pag: 'Usuarios',
                        timer: 2000,
                        ruta: 'login'
                    });
                }
            } catch (err) {
                console.error('Error al ejecutar la consulta', err);
                res.status(500).send('Error al procesar la solicitud: ' + err);
            }
        }
        

    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al procesar la solicitud: ' + err);
    }
});


//Registro
forms.post('/register', async (req, res) => {
    const nombre = req.body.first_name;
    const apellido = req.body.last_name;
    const Usua = req.body.usu;
    const correo = req.body.email;
    const estado = req.body.visitors;
    const tel = req.body.phone;
    const pass = req.body.password;
    const ciudad = req.body.lugar;
    const confpass = req.body.confirm_password;
    const id = numeroAleatorioGrande();
    const hashedPassword = bcrypt.hashSync(pass, 5);
    console.log(hashedPassword)

    // Verificar que la contraseña y la confirmación coincidan
    if (pass === confpass) {
        try {
            // Verificar si el nombre de usuario ya existe en la base de datos
            const queryCheckUser = 'SELECT * FROM usuarios WHERE nomusuario = $1 OR correo = $2';
            const valuesCheckUser = [Usua, correo]; // Usua es el nombre de usuario
            const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

            if (resultCheckUser.rowCount > 0) {
                res.render('registro', {
                    alert: true,
                    alertTitle: "Usuario o correo existente",
                    alertMessage: "Tu correo o usuario ya otro usuario los utilizo",
                    alertIcon: "warning",
                    showConfirmButton: false,
                    pag: 'Usuarios',
                    timer: 2000,
                    ruta: 'registro'
                });
            } else {
                const queryInsertUser = 'INSERT INTO usuarios (idusuario, nombre, correo, contrasena, apellido, nomusuario, estado, ciudad, tel) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)';
                const valuesInsertUser = [id, nombre, correo, hashedPassword, apellido, Usua, estado, ciudad, tel];
                const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

                if (resultInsertUser.rowCount > 0) {
                    res.render('registro', {
                        alert: true,
                        alertTitle: "Registro Exitoso",
                        alertMessage: "¡BIENVENIDO! Ya eres parte de esta gran comunidad",
                        alertIcon: "success",
                        showConfirmButton: false,
                        pag: 'Usuarios',
                        timer: 2000,
                        ruta: ''
                    });
                } else {
                    res.status(500).send('Error al insertar los datos: ' + err);
                }
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al insertar los datos: ' + err);
        }
    } else {
        res.render('registro', {
            alert: true,
            alertTitle: "Las contraseñas no coinciden",
            alertMessage: "Recuerda poner una contraseña que la recuerdes",
            alertIcon: "info",
            showConfirmButton: false,
            timer: 2000,
            pag: 'Usuarios',
            ruta: 'registro'
        });
    }
});

//Editar
forms.post('/editar', async (req, res) => {
    const idusuario = req.body.id;
    const nombre = req.body.first_name;
    const apellido = req.body.last_name;
    const Usua = req.body.usu;
    const correo = req.body.email;
    const estado = req.body.estado;
    const tel = req.body.phone;
    const ciudad = req.body.lugar;

    try {
        const query = 'UPDATE usuarios SET nombre = $1, apellido = $2, nomusuario = $3, estado = $4, ciudad = $5, tel = $6, correo = $7 WHERE idusuario = $8';
        const values = [nombre, apellido, Usua, estado, ciudad,tel, correo, idusuario];

        try {
            const result = await client.query(query, values);

            if (result.rowCount > 0) {
                try {
                    const result = await client.query(`SELECT * FROM usuarios WHERE status = 1;`);
                    res.render('perfil', {
                        alert: true,
                        alertTitle: "Envio exitoso",
                        alertMessage: "los datos an sido actualizados con exito",
                        alertIcon: "success",
                        showConfirmButton: false,
                        timer: 2000,
                        pag: 'Usuarios',
                        ruta: '',
                        results: result.rows
                    });
                } catch (err) {
                    console.error('Error al ejecutar la consulta', err);
                    res.status(500).send('Error al obtener los datos');
                }
            } else {
                res.status(404).send('Usuario no encontrado');  
            }
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            res.status(500).send('Error en el servidor',error);
        }
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al insertar los datos: ' + err);
    }
});


//Editar Producto
forms.post('/editarproducto', async (req, res) => {
    const Nombre = req.body.nombreProducto;
    const descripcion = req.body.descripcionProducto;
    const precio = req.body.precioProducto;
    const cantidad = req.body.cantidadProducto;
    const id = req.body.id;

    try {
        const query = 'UPDATE productos SET titulo = $1, descripcion = $2, precioahora = $3, cantidad = $4 WHERE idproducto = $5;';
        const values = [Nombre, descripcion, precio, cantidad, id];

        try {
            const result = await client.query(query, values);

            if (result.rowCount > 0) {
                const queryCheckUser = `SELECT * FROM productos WHERE idproducto = $1`;
                const valuesCheckUser = [id]; // Usua es el nombre de usuario
                const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

                if (resultCheckUser.rowCount > 0) {
                    const queryCheckUser2 = `SELECT * FROM imagenesproductos WHERE producto = $1`;
                    const valuesCheckUser2 = [id]; // Usua es el nombre de usuario
                    const resultCheckUser2 = await client.query(queryCheckUser2, valuesCheckUser2);

                    if (resultCheckUser2.rowCount > 0) {
                    res.render('subir-fotos', {
                        pag: 'subir-fotos',
                        nombre: req.session.usuario,
                        session: req.session.loggedin,
                        correo: req.session.correo,
                        noti: req.session.numnoti,
                        usuario: req.session.idusuario,
                        productos: resultCheckUser.rows,
                        imagenes: resultCheckUser2.rows,
                        alert: true,
                        alertTitle: "Edicion correcta",
                        alertMessage: "Los cambios han sido exitosos",
                        alertIcon: "success",
                        showConfirmButton: false,
                        timer: 2000,
                        ruta: 'subir-fotos/'+id
                    });
                    } else {
                        res.render('subir-fotos', {
                        pag: 'subir-fotos',
                        nombre: req.session.usuario,
                        session: req.session.loggedin,
                        correo: req.session.correo,
                        noti: req.session.numnoti,
                        usuario: req.session.idusuario,
                        productos: resultCheckUser.rows,
                        imagenes: [],
                        alert: true,
                        alertTitle: "Edicion correcta",
                        alertMessage: "Los cambios han sido exitosos",
                        alertIcon: "success",
                        showConfirmButton: false,
                        timer: 2000,
                        ruta: 'subir-fotos/'+id,
                        mensaje: 'No hay imágenes disponibles para este producto'
                        });
                        
                    }
                } else {
                    console.log(id)
                }
            } else {
                res.status(404).send('Producto no encontrado');  
            }
        } catch (error) {
            console.error('Error al cambiar los datos:', error);
            res.status(500).send('Error en el servidor',error);
        }
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al insertar los datos: ' + err);
    }
});

//Nuevo Producto
forms.post('/NewProduct', async (req, res) => {
    const titulo = req.body.producto;
    const descripcion = req.body.descripcion;
    const precio = req.body.precio;
    const tipoventa = req.body.subasta ? true : false;
    const fechafinal = req.body.fechahora;
    const cantidad = req.body.cantidadProducto;
    const idusuario = req.session.idusuario;
    const idproducto = numeroAleatorioGrande(); 
    

        try {
            const queryInsertUser = 'INSERT INTO productos (idproducto, idusuario, titulo, descripcion, preciopartida, precioahora, finalsubasta,tipo, cantidad) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)';
            const valuesInsertUser = [idproducto, idusuario, titulo, descripcion, precio, precio, fechafinal, tipoventa, cantidad];
            const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

            if (resultInsertUser.rowCount > 0) {
                res.render('subir-producto', {
                    alert: true,
                    alertTitle: "Producto agregado!",
                    alertMessage: "Ahora tu producto lo pondremos a la venta",
                    alertIcon: "success",
                    showConfirmButton: false,
                    pag: 'Usuarios',
                    timer: 2000,
                    nombre: req.session.usuario,
                    correo: req.session.correo,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    ruta: 'subir-fotos/' + idproducto
                });
            } else {
                res.status(500).send('Error al insertar los datos: ' + err);
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al insertar los datos: ' + err);
        }
});

forms.post('/Newcarrito', async (req, res) => {

    const idcarrito = numeroAleatorioGrande();
    const idusuario = req.session.idusuario;
    const idproducto = req.body.idproducto; // Recibe el idproducto desde AJAX
    const cantidad = 1;
    const estado = 'activo';
    
    

    try {
        const queryCheckUser = `SELECT * FROM carrito WHERE idusuariofk = $1 AND idproductofk =  $2 AND carrito.estado = 'activo' ;`;
        const valuesCheckUser = [idusuario, idproducto]; // Usua es el nombre de usuario
        const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

        if (resultCheckUser.rowCount > 0) {
            res.json({
                alert: true,
                alertTitle: "Ya existe en tu carrito!",
                alertMessage: "Tu producto está en espera de tu compra",
                alertIcon: "success"
            });
        } else {
            const queryInsertUser = 'INSERT INTO carrito (idcarrito, idusuariofk, idproductofk, cantidad, estado) VALUES ($1, $2, $3, $4, $5)';
            const valuesInsertUser = [idcarrito, idusuario, idproducto, cantidad, estado];
            const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

            if (resultInsertUser.rowCount > 0) {
                res.json({
                    alert: true,
                    alertTitle: "Agregado al carrito!",
                    alertMessage: "Tu producto está en espera de tu compra",
                    alertIcon: "success"
                });            
                console.error('todo bien')
            } else {
                res.status(500).json({ message: 'Error al insertar los datos' });
            }
        }
    
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).json({ message: 'Error al insertar los datos: ' + err });
    }
});

forms.post('/calificacion', async (req, res) => {
    const Id = numeroAleatorioGrande();
    const usuario = req.session.idusuario;
    const producto = req.body.idproducto; // Recibe el idproducto desde AJAX
    const calificacion = req.body.valorSeleccionado;
    const texto = req.body.texto;
    
    

    try {
        const queryInsertUser = 'INSERT INTO calificaciones (idcalificacion, idusuario, producto, calificacion, comentario) VALUES ($1, $2, $3, $4, $5);';
        const valuesInsertUser = [Id, usuario, producto, calificacion, texto];
        const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

        if (resultInsertUser.rowCount > 0) {
            res.json({
                alert: true,
                alertTitle: "Comentario agregado!",
                alertMessage: "Gracias por tu apoyo en este producto",
                alertIcon: "success"
            });            
            console.error('todo bien')
        } else {
            res.status(500).json({ message: 'Error al insertar los datos' });
        }
    
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).json({ message: 'Error al insertar los datos: ' + err });
    }
});



forms.post('/borrararticulo', async (req, res) => {

    const art = req.body.articulo;

    try {
        const queryInsertUser = 'delete from carrito where idcarrito = $1';
        const valuesInsertUser = [art];
        const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

        if (resultInsertUser.rowCount > 0) {
            res.json({
                alert: true,
                alertTitle: "Agregado al carrito!",
                alertMessage: "Tu producto está en espera de tu compra",
                alertIcon: "success"
            });
        } else {
            res.status(500).json({ message: 'Error al insertar los datos' });
        }
    
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).json({ message: 'Error al insertar los datos: ' + err });
    }
});

// SELECT SUM(precioahora * p.cantidad) AS total FROM carrito
// INNER JOIN productos as p ON idproducto = idproductofk
// INNER JOIN usuarios as u ON u.idusuario = idusuariofk
// INNER JOIN imagenesproductos ON idproductofk = producto
// WHERE idusuariofk = 27978031 AND esprincipal = true;

function numeroAleatorioGrande() {
    const min = 1n; // El mínimo valor
    const max = 92233720n; // El máximo valor permitido

    // Generamos un número aleatorio entre min y max
    return min + (BigInt(Math.floor(Math.random() * Number(max - min + 1n))));
}
async function Notificaciones() {
    //Notificaciones
    const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
    const valuesnotifi = [req.session.idusuario];
    const resnotifi = await client.query(querynotifi, valuesnotifi);
    if (resnotifi.rowCount > 0) {
        req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
    } else {
        req.session.numnoti = 0; // Si no hay resultados, asigna 0
    }

    return req.session.numnoti;
}
module.exports = forms;