const express = require('express');
const controller = express();
const { client } = require('./database/db');
const connections = require ('./database/db');
const bcrypt = require('bcryptjs');
const { rows } = require('pg/lib/defaults');

//rutas
controller.get('/reportes', (req, res) => {
    res.render('reportes', {
        pag: 'reportes',
        inicio: false
    });
});

//Subir Productos
controller.get('/reportes-mensajes', (req, res) => {
    if (req.session.loggedin) {
        res.render('reportes-mensajes', {
            pag: 'reportes-mensajes',
            nombre: req.session.usuario,
            correo: req.session.correo,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            session: req.session.loggedin
        });
    } else {
        res.render('reportes-mensajes', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
    
});


//reporte Compras
controller.get('/reportes-compras', async (req, res) => {
    const id = req.session.idusuario;
    if (req.session.loggedin) {
        try {
            const querytotal = `
                SELECT count(productos.idusuario) AS usuarios, count(detalletransacciones.idproducto) AS productos, SUM(preciounitario) AS total FROM detalletransacciones
			INNER JOIN transacciones ON transacciones.idtransaccion = detalletransacciones.idtransaccion
            INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
			INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
			WHERE idcomprador = $1 AND esprincipal = true
            `;
            const resulttotal = await client.query(querytotal, [id]);
    
            if (resulttotal.rowCount > 0) {
                const queryproductos = `
                    SELECT *, detalletransacciones.creadoen AS horas FROM detalletransacciones
			INNER JOIN transacciones ON transacciones.idtransaccion = detalletransacciones.idtransaccion
            INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
			INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
			WHERE idcomprador = $1 AND esprincipal = true
            ORDER BY horas DESC;
                `;
                const resultproductos = await client.query(queryproductos, [id]);
        
                if (resultproductos.rowCount > 0) {
                    res.render('reportes-compras', {
                        pag: 'reportes',
                        total: resulttotal.rows,
                        productos: resultproductos.rows,
                        nombre: req.session.usuario,
                        correo: req.session.correo,
                        usuario: req.session.idusuario,
                        noti: req.session.numnoti,
                        session: req.session.loggedin
                    });
                } else {
                    res.render('reportes-compras', {
                        pag: 'reportes',
                        total: resulttotal.rows,
                        productos: [],
                        nombre: req.session.usuario,
                        correo: req.session.correo,
                        usuario: req.session.idusuario,
                        noti: req.session.numnoti,
                        session: req.session.loggedin
                    });
                }
            } else {
                res.render('reportes-compras', {
                    pag: 'reportes',
                    total: [],
                    nombre: req.session.usuario,
                    correo: req.session.correo,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    session: req.session.loggedin
                });
            }
        } catch (err) {
            console.error('Error al generar el ticket:', err);
            res.status(500).send('Error interno del servidor');
        }
    } else {
        res.render('reportes-compras', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});



//reportes
controller.get('/reportes-ventas', async (req, res) => {
    const id = req.session.idusuario;
    if (req.session.loggedin) {
        try {
            const querytotal = `
                SELECT count(productos.idusuario) AS usuarios, count(detalletransacciones.idproducto) AS productos, SUM(preciounitario) AS total FROM detalletransacciones
			INNER JOIN transacciones ON transacciones.idtransaccion = detalletransacciones.idtransaccion
            INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
			INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
			WHERE productos.idusuario = $1 AND esprincipal = true;
            `;
            const resulttotal = await client.query(querytotal, [id]);
    
            if (resulttotal.rowCount > 0) {
                const queryproductos = `
                    SELECT *, detalletransacciones.creadoen AS horas FROM detalletransacciones
                INNER JOIN transacciones ON transacciones.idtransaccion = detalletransacciones.idtransaccion
                INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
                INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
                WHERE productos.idusuario = $1 AND esprincipal = true
                ORDER BY horas DESC;
                `;
                const resultproductos = await client.query(queryproductos, [id]);
        
                if (resultproductos.rowCount > 0) {
                    res.render('reportes-ventas', {
                        pag: 'reportes',
                        total: resulttotal.rows,
                        productos: resultproductos.rows,
                        nombre: req.session.usuario,
                        correo: req.session.correo,
                        usuario: req.session.idusuario,
                        noti: req.session.numnoti,
                        session: req.session.loggedin
                    });
                } else {
                    res.render('reportes-ventas', {
                        pag: 'reportes',
                        total: resulttotal.rows,
                        productos: [],
                        nombre: req.session.usuario,
                        correo: req.session.correo,
                        usuario: req.session.idusuario,
                        noti: req.session.numnoti,
                        session: req.session.loggedin
                    });
                }
            } else {
                res.render('reportes-ventas', {
                    pag: 'reportes',
                    total: [],
                    nombre: req.session.usuario,
                    correo: req.session.correo,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    session: req.session.loggedin
                });
            }
        } catch (err) {
            console.error('Error al generar el ticket:', err);
            res.status(500).send('Error interno del servidor');
        }
    } else {
        res.render('reportes-ventas', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});


//Mis ventas
controller.get('/misventas', async (req, res) => {
    const id = req.session.idusuario;
    if (req.session.loggedin) {
    const query2 = `
        SELECT *, detalletransacciones.creadoen AS horas FROM detalletransacciones
                INNER JOIN transacciones ON transacciones.idtransaccion = detalletransacciones.idtransaccion
                INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
                INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
                WHERE productos.idusuario = $1 AND esprincipal = true
                ORDER BY horas DESC;
;
    `;
    const results = await client.query(query2, [id]);

    if (results.rowCount > 0) {
        res.render('misventas', {
            pag: 'misventas',
            results: results.rows,
            nombre: req.session.usuario,
            session: req.session.loggedin,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            correo: req.session.correo
        });
    } else {
        res.render('misventas', {
            pag: 'misventas',
            results: [],
            nombre: req.session.usuario,
            session: req.session.loggedin,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            correo: req.session.correo
        });
    }
} else {
    res.render('misventas', {
        session: false,
        nombre: 'Acceso no autorizado',
        correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
    });
}
});




//Subir Productos
controller.get('/miscompras', async (req, res) => {
    const id = req.session.idusuario;
    if (req.session.loggedin) {
    const query2 = `
        SELECT *, detalletransacciones.creadoen AS horas FROM detalletransacciones
			INNER JOIN transacciones ON transacciones.idtransaccion = detalletransacciones.idtransaccion
            INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
			INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
			WHERE idcomprador = $1 AND esprincipal = true
            ORDER BY horas DESC;
;
    `;
    const results = await client.query(query2, [id]);

    if (results.rowCount > 0) {
        res.render('miscompras', {
            pag: 'miscompras',
            results: results.rows,
            nombre: req.session.usuario,
            session: req.session.loggedin,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            correo: req.session.correo
        });
    } else {
        res.render('miscompras', {
            pag: 'miscompras',
            results: [],
            nombre: req.session.usuario,
            session: req.session.loggedin,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            correo: req.session.correo
        });
    }
} else {
    res.render('index', {
        session: false,
        nombre: 'Acceso no autorizado',
        correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
    });
}
});


//Tickets
controller.get('/ticket/:id', async (req, res) => {
    const Id = req.params.id;
    if (req.session.loggedin) {
    try {
        const query = `
            SELECT * FROM detalletransacciones
            INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
			INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
            WHERE idtransaccion = $1 AND esprincipal = true;
        `;
        const result = await client.query(query, [Id]);

        if (result.rowCount > 0) {
            const query2 = `
                SELECT Count(productos.cantidad) AS canproductos, SUM(preciounitario) AS suma FROM detalletransacciones
                INNER JOIN productos ON detalletransacciones.idproducto = productos.idproducto
                INNER JOIN imagenesproductos ON detalletransacciones.idproducto = producto
                WHERE idtransaccion = $1 AND esprincipal = true;
            `;
            const result2 = await client.query(query2, [Id]);

            if (result2.rowCount > 0) {
                res.render('ticket', {
                    pag: 'ticket',
                    results: result.rows,
                    results2: result2.rows,
                    NumeroTicket: Id,
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo
                });
            } else {
                res.status(404).send('No se encontraron productos para la transacción');
            }
        } else {
            res.status(404).send('No se encontraron productos para la transacción');
        }
    } catch (err) {
        console.error('Error al generar el ticket:', err);
        res.status(500).send('Error interno del servidor');
    }
} else {
    res.render('index', {
        session: false,
        nombre: 'Acceso no autorizado',
        correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
    });
}
});


// Ventana Principal
controller.get('/', async (req, res) => {
    if (req.session.loggedin) {
        try {
            //Notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }


            const result = await client.query(`SELECT * FROM productos
                INNER JOIN imagenesproductos ON idproducto = producto 
                WHERE esprincipal = true AND tipo = 'false' OR (finalsubasta > NOW() AND tipo = 'true') AND esprincipal = true
                ORDER BY productos.creadoen DESC;`);
            res.render('index', {
                
                pag: 'Index',
                results: result.rows,
                nombre: req.session.usuario,
                session: req.session.loggedin,
                usuario: req.session.idusuario,
                noti: req.session.numnoti,
                correo: req.session.correo
            });
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('index', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});

//pago
controller.get('/pago', async (req, res) => {
    const id = req.session.idusuario;
    if (req.session.loggedin) {
        try {
            //Notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }

            // Verificar si el nombre de usuario ya existe en la base de datos
            const queryCheckUser = `SELECT * FROM carrito
                INNER JOIN productos ON idproducto = idproductofk
                INNER JOIN usuarios as u ON u.idusuario = idusuariofk
                INNER JOIN imagenesproductos ON idproductofk = producto
				LEFT JOIN subastas AS s ON s.idproducto = productos.idproducto
                WHERE idusuariofk = $1 AND esprincipal = true AND carrito.estado = 'activo' AND tipo = 'false' OR
				s.montopuja = (
                    SELECT MAX(s1.montopuja)
                    FROM subastas AS s1
                    WHERE s1.idproducto = s.idproducto
                ) AND finalsubasta < NOW() AND s.idusuario = $2 AND idusuariofk = $3 AND esprincipal = true`;
            const valuesCheckUser = [id,id,id]; 
            const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

            if (resultCheckUser.rowCount > 0) {
                const queryventa = `SELECT Count(productos.cantidad) AS canproductos, SUM(precioahora) AS suma FROM carrito
                    INNER JOIN productos ON idproducto = idproductofk
                INNER JOIN usuarios as u ON u.idusuario = idusuariofk
                INNER JOIN imagenesproductos ON idproductofk = producto
				LEFT JOIN subastas AS s ON s.idproducto = productos.idproducto
                WHERE idusuariofk = $1 AND esprincipal = true AND carrito.estado = 'activo' AND tipo = 'false' OR
				s.montopuja = (
                    SELECT MAX(s1.montopuja)
                    FROM subastas AS s1
                    WHERE s1.idproducto = s.idproducto
                ) AND finalsubasta < NOW() AND s.idusuario = $2 AND idusuariofk = $3 AND esprincipal = true`;
                const valuesventa = [id,id,id]; 
                const resultventa = await client.query(queryventa, valuesventa);

                if (resultventa.rowCount > 0) {
                    res.render('pago', {
                        inicio: true,
                        pag: 'pago',
                        results: resultCheckUser.rows,
                        productos: resultventa.rows,
                        nombre: req.session.usuario,
                        correo: req.session.correo,
                        noti: req.session.numnoti,
                        usuario: req.session.idusuario,
                        session: req.session.loggedin
                    });
                } else {
                    console.log('No hay resultados')
                }
            } else {
                console.log('No hay resultados')
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al insertar los datos: ' + err);
        }
    } else {
        res.render('index', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});



// Ventana notificaciones
controller.get('/notificaciones', async (req, res) => {
    if (req.session.loggedin) {
        try {
            // Update necesario para eliminar las cosas nuevas
            const queryInsertUser = 'UPDATE notificaciones SET leido = true WHERE usuariocorresponsal = $1';
            const valuesInsertUser = [req.session.idusuario];
            const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);


            //Si hay notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }

            const query = (`SELECT * FROM notificaciones AS n
                INNER JOIN usuarios AS u ON u.idusuario = n.idusuario
                WHERE usuariocorresponsal = $1`);
            const values = [req.session.idusuario];
            const result = await client.query(query, values);
            if(result.rowCount > 0){
                res.render('notificaciones', {
                
                    pag: 'notificaciones',
                    results: result.rows,
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo
                });
            } else {
                res.render('notificaciones', {
                
                    pag: 'notificaciones',
                    results: [],
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo
                });
                console.log('No funciona')
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('index', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});


//Ventana de contactos
controller.get('/contactos', async (req, res) => {
    const Miid = req.session.idusuario;
    if (req.session.loggedin) {
        try {
            //Notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }


            const query = `SELECT *
                FROM (
                    SELECT 
                        usuarios.*, 
                        contacto,
                        (SELECT contenido 
                        FROM mensajes 
                        WHERE (idremitente = $1 OR idreceptor = $2) 
                        AND (idremitente = contacto OR idreceptor = contacto)
                        ORDER BY mensajecreado DESC LIMIT 1) AS ultimo_mensaje,
                        (SELECT mensajecreado 
                        FROM mensajes 
                        WHERE (idremitente = $3 OR idreceptor = $4) 
                        AND (idremitente = contacto OR idreceptor = contacto)
                        ORDER BY mensajecreado DESC LIMIT 1) AS fecha
                    FROM (
                        SELECT idremitente AS contacto
                        FROM mensajes
                        WHERE idremitente != $5
                        UNION
                        SELECT idreceptor AS contacto
                        FROM mensajes
                        WHERE idreceptor != $6
                    ) contactos
                    INNER JOIN usuarios ON usuarios.idusuario = contactos.contacto
                ) AS subconsulta
                WHERE fecha IS NOT NULL
                ORDER BY contacto;`;
            const values = [Miid, Miid, Miid, Miid, Miid, Miid];
            const result = await client.query(query, values);

            if (result.rowCount > 0) {
                res.render('contactos', {
                    pag: 'contactos',
                    results: result.rows,
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo
                });
            } else {
                res.render('contactos', {
                    pag: 'contactos',
                    results: [],
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo
                });
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('contactos', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});


// Ventana de chats
controller.get('/chat/:idusuario', async (req, res) => {
    const idUsuario = req.params.idusuario;
    if (req.session.loggedin) {
        try {
            //Notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }

            // Verificar si el nombre de usuario ya existe en la base de datos
            const queryremi = 'SELECT * FROM usuarios WHERE idusuario = $1';
            const valuesremi = [idUsuario]; // Usua es el nombre de usuario
            const resultremi = await client.query(queryremi, valuesremi);

            if (resultremi.rowCount > 0) {
                const result = await client.query(
                    `SELECT mensajes.*, usuarios.nombre AS nombre_receptor
                     FROM mensajes
                     INNER JOIN usuarios ON usuarios.idusuario = mensajes.idreceptor
                     WHERE (mensajes.idremitente = $1 OR idreceptor = $2) AND (mensajes.idremitente = $3 OR idreceptor = $4)`,
                    [idUsuario, idUsuario, req.session.idusuario, req.session.idusuario]
                );
                res.render('chat', {
                    pag: 'chat',
                    results: result.rows,
                    remitente: resultremi.rows,
                    nombre: req.session.usuario, 
                    session: req.session.loggedin, 
                    usuario: req.session.idusuario, 
                    usuarioremitente: idUsuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo 
                });
            } else {
                console.log('Hola')
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta:', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('chat', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});


// Mis productos
controller.get('/misproductos', async (req, res) => {
    if (req.session.loggedin) {
        try {
            //Notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }


            const result = await client.query(
                `SELECT * 
                FROM productos
                LEFT JOIN imagenesproductos ON idproducto = producto AND esprincipal = true
                WHERE idusuario = $1;`, 
                [req.session.idusuario]
            );
            
            res.render('misproductos', {
                
                pag: 'Index',
                results: result.rows,
                nombre: req.session.usuario,
                session: req.session.loggedin,
                noti: req.session.numnoti,
                usuario: req.session.idusuario,
                correo: req.session.correo
            });
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('misproductos', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});

//Ventanada de edit
controller.get('/perfil/:idusuario', async (req, res) => {
    const id = req.params.idusuario;
    try {
        //Notificaciones
        const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
        const valuesnotifi = [req.session.idusuario];
        const resnotifi = await client.query(querynotifi, valuesnotifi);
        if (resnotifi.rowCount > 0) {
            req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
        } else {
            req.session.numnoti = 0; // Si no hay resultados, asigna 0
        }

        // Verificar si el nombre de usuario ya existe en la base de datos
        const queryCheckUser = 'SELECT * FROM usuarios WHERE idusuario = $1';
        const valuesCheckUser = [id]; // Usua es el nombre de usuario
        const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

        if (resultCheckUser.rowCount > 0) {
            res.render('perfil', {
                inicio: true,
                pag: 'Usuarios',
                results: resultCheckUser.rows,
                nombre: req.session.usuario,
                noti: req.session.numnoti,
                correo: req.session.correo,
                usuario: req.session.idusuario,
                session: req.session.loggedin
            });
        } else {
            console.log('Hola')
        }
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al insertar los datos: ' + err);
    }
});

controller.get('/eliminar/:idusuario', async (req, res) => {
    const id = req.params.idusuario;
    const query = 'UPDATE usuarios SET status = 0 WHERE idusuario = $1';
    const values = [id];

    try {
        const result = await client.query(query, values);

        if (result.rowCount > 0) { 
            res.redirect('/');  
        } else {
            res.status(404).send('Usuario no encontrado');  
        }
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        res.status(500).send('Error en el servidor');
    }
});

controller.get('/eliminarusuario', async (req, res) => {
    try {
        const result = await client.query(`SELECT * FROM usuarios;`);
        res.render('index', {
            pag: 'Usuarios',
            inicio: true,
            results: result.rows
        });
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al obtener los datos');
    }
});

//Usuarios
controller.get('/usuarios', async (req, res) => {
    if (req.session.loggedin) {
        try {
            const result = await client.query(`SELECT * FROM usuarios WHERE status = 1;`);
            res.render('usuarios', {
                inicio: true,
                pag: 'Usuarios',
                results: result.rows,
                nombre: req.session.usuario,
                usuario: req.session.idusuario,
                noti: req.session.numnoti,
                correo: req.session.correo
            });
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('usuarios', {
            inicio: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});

//Carrito
controller.get('/carrito', async (req, res) => {
    const id = req.session.idusuario;

    if (req.session.loggedin) {
        try {
            //Notificaciones
            const querynotifi = `SELECT count(tipo) AS numnoti FROM notificaciones WHERE usuariocorresponsal = $1 AND leido = false;`;
            const valuesnotifi = [req.session.idusuario];
            const resnotifi = await client.query(querynotifi, valuesnotifi);
            if (resnotifi.rowCount > 0) {
                req.session.numnoti = resnotifi.rows[0].numnoti; // Asigna el conteo a la sesión
            } else {
                req.session.numnoti = 0; // Si no hay resultados, asigna 0
            }

            // Verificar si el nombre de usuario ya existe en la base de datos
            const queryCheckUser = `SELECT * FROM carrito
                INNER JOIN productos ON idproducto = idproductofk
                INNER JOIN usuarios as u ON u.idusuario = idusuariofk
                INNER JOIN imagenesproductos ON idproductofk = producto
				LEFT JOIN subastas AS s ON s.idproducto = productos.idproducto
                WHERE idusuariofk = $1 AND esprincipal = true AND carrito.estado = 'activo' AND tipo = 'false' OR
				s.montopuja = (
                    SELECT MAX(s1.montopuja)
                    FROM subastas AS s1
                    WHERE s1.idproducto = s.idproducto
                ) AND finalsubasta < NOW() AND s.idusuario = $2 AND idusuariofk = $3 AND esprincipal = true`;
            // const queryCheckUser = `SELECT * FROM carrito
            //     INNER JOIN productos ON idproducto = idproductofk
            //     INNER JOIN usuarios as u ON u.idusuario = idusuariofk
            //     INNER JOIN imagenesproductos ON idproductofk = producto
            //     WHERE idusuariofk = $1 AND esprincipal = true AND carrito.estado = 'activo';`;
            const valuesCheckUser = [id, id, id]; 
            const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

            // SELECT * FROM productos AS d
            //     INNER JOIN subastas AS s ON s.idproducto = d.idproducto
            //     INNER JOIN usuarios AS u ON u.idusuario = s.idusuario
                // WHERE s.montopuja = (
                //     SELECT MAX(s1.montopuja)
                //     FROM subastas AS s1
                //     WHERE s1.idproducto = s.idproducto
                // ) AND finalsubasta < NOW() AND u.idusuario = 60555435;

            if (resultCheckUser.rowCount > 0) {
                const queryventa = `SELECT Count(productos.cantidad) AS canproductos, SUM(precioahora) AS suma FROM carrito
                    INNER JOIN productos ON idproducto = idproductofk
                INNER JOIN usuarios as u ON u.idusuario = idusuariofk
                INNER JOIN imagenesproductos ON idproductofk = producto
				LEFT JOIN subastas AS s ON s.idproducto = productos.idproducto
                WHERE idusuariofk = $1 AND esprincipal = true AND carrito.estado = 'activo' AND tipo = 'false' OR
				s.montopuja = (
                    SELECT MAX(s1.montopuja)
                    FROM subastas AS s1
                    WHERE s1.idproducto = s.idproducto
                ) AND finalsubasta < NOW() AND s.idusuario = $2 AND idusuariofk = $3 AND esprincipal = true`;
                const valuesventa = [id, id, id]; 
                const resultventa = await client.query(queryventa, valuesventa);

                if (resultventa.rowCount > 0) {
                    res.render('carrito', {
                        inicio: true,
                        pag: 'carrito',
                        results: resultCheckUser.rows,
                        productos: resultventa.rows,
                        nombre: req.session.usuario,
                        correo: req.session.correo,
                        noti: req.session.numnoti,
                        usuario: req.session.idusuario,
                        session: req.session.loggedin
                    });
                } else {
                    console.log('No hay resultados')
                }
            } else {
                res.render('carrito', {
                    inicio: true,
                    pag: 'carrito',
                    results: [],
                    productos: [],
                    nombre: req.session.usuario,
                    correo: req.session.correo,
                    noti: req.session.numnoti,
                    usuario: req.session.idusuario,
                    session: req.session.loggedin
                });
            }
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al insertar los datos: ' + err);
        }
    } else {
        res.render('usuarios', {
            inicio: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});


//rutas
controller.get('/registro', (req, res) => {
    res.render('registro', {
        pag: 'registro',
        inicio: false
    });
});
//Login
controller.get('/login', (req, res) => {
    res.render('login', {
        pag: 'login',
        inicio: false
    });
});
//Subir Productos
controller.get('/subir-producto', (req, res) => {
    if (req.session.loggedin) {
        res.render('subir-producto', {
            pag: 'subir-producto',
            nombre: req.session.usuario,
            correo: req.session.correo,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            session: req.session.loggedin
        });
    } else {
        res.render('subir-producto', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
    
});

//Subir Productos
controller.get('/pruebas', (req, res) => {
    res.render('pruebas', {
        pag: 'pruebas',
        inicio: false,
        nombre: req.session.usuario,
        correo: req.session.correo,
        usuario: req.session.idusuario,
        noti: req.session.numnoti,
    });
});
//Oferta
controller.get('/oferta', (req, res) => {
    if (req.session.loggedin) {
        res.render('oferta', {
            pag: 'oferta',
            nombre: req.session.usuario,
            correo: req.session.correo,
            usuario: req.session.idusuario,
            noti: req.session.numnoti,
            session: req.session.loggedin
        });
    } else {
        res.render('oferta', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});



//Subir fotos del Productos
controller.get('/producto/:idproducto', async (req, res) => {
    const id = req.params.idproducto;
    if (req.session.loggedin) {
    try {
        const queryProduct = `SELECT productos.*, COALESCE(AVG(calificaciones.calificacion), 0) AS promedio
            FROM productos
            LEFT JOIN calificaciones ON productos.idproducto = calificaciones.producto
            WHERE productos.idproducto = $1 
            GROUP BY productos.idproducto;
`;
        const valuesProduct = [id];
        const resultProduct = await client.query(queryProduct, valuesProduct);

        if (resultProduct.rowCount > 0) {
            const queryImages = `SELECT * FROM imagenesproductos WHERE producto = $1`;
            const valuesImages = [id];
            const resultImages = await client.query(queryImages, valuesImages);

            if (resultImages.rowCount > 0) {
                const querycommets = `SELECT * FROM calificaciones AS c
                    INNER JOIN usuarios AS u ON c.idusuario = u.idusuario
                    WHERE c.producto = $1`;
                const valuescommets = [id];
                const resultcommets = await client.query(querycommets, valuescommets);

                if (resultcommets.rowCount > 0) {
                    const querysubasta = `SELECT *, s.creadoen AS subcreado FROM subastas AS s
                        INNER JOIN usuarios AS u ON u.idusuario = s.idusuario
                        INNER JOIN productos AS pro ON s.idproducto = pro.idproducto
                        WHERE s.idproducto = $1;`;
                    const valuessubasta = [id];
                    const resultsubasta = await client.query(querysubasta, valuessubasta);

                    if (resultsubasta.rowCount > 0) {
                        res.render('producto', {
                            pag: 'producto',
                            results: resultProduct.rows,
                            imagenes: resultImages.rows,
                            comentarios: resultcommets.rows,
                            pujas: resultsubasta.rows,
                            nombre: req.session.usuario,
                            usuario: req.session.idusuario,
                            session: req.session.loggedin,
                            noti: req.session.numnoti,
                            correo: req.session.correo
                        });
                        console.log('La consulta si salio bien, entonces no se por que da error');
                    } else {
                        res.render('producto', {
                            pag: 'producto',
                            results: resultProduct.rows,
                            imagenes: resultImages.rows,
                            comentarios: resultcommets.rows,
                            pujas: [],
                            nombre: req.session.usuario,
                            session: req.session.loggedin,
                            noti: req.session.numnoti,
                            usuario: req.session.idusuario,
                            correo: req.session.correo,
                            mensaje: 'No hay imágenes disponibles para este producto O pujas'
                        });
                    }
                } else {
                    //Aqui un 
                    const querysubasta = `SELECT *, s.creadoen AS subcreado FROM subastas AS s
                        INNER JOIN usuarios AS u ON u.idusuario = s.idusuario
                        INNER JOIN productos AS pro ON s.idproducto = pro.idproducto
                        WHERE s.idproducto = $1;`;
                    const valuessubasta = [id];
                    const resultsubasta = await client.query(querysubasta, valuessubasta);

                    if (resultsubasta.rowCount > 0) {
                        res.render('producto', {
                            pag: 'producto',
                            results: resultProduct.rows,
                            imagenes: resultImages.rows,
                            comentarios: [],
                            pujas: resultsubasta.rows,
                            nombre: req.session.usuario,
                            usuario: req.session.idusuario,
                            session: req.session.loggedin,
                            noti: req.session.numnoti,
                            correo: req.session.correo
                        });
                        console.log('La consulta si salio bien, entonces no se por que da error');
                    } else {
                        res.render('producto', {
                            pag: 'producto',
                            results: resultProduct.rows,
                            imagenes: resultImages.rows,
                            comentarios: [],
                            pujas: [],
                            nombre: req.session.usuario,
                            session: req.session.loggedin,
                            noti: req.session.numnoti,
                            usuario: req.session.idusuario,
                            correo: req.session.correo,
                            mensaje: 'No hay imágenes disponibles para este producto O pujas'
                        });
                        console.log('La consulta para las pujas salio negativa')
                    }
                }
            } else {
                res.render('producto', {
                    pag: 'producto',
                    results: resultProduct.rows,
                    imagenes: [],
                    comentarios: [],
                    pujas: [],
                    nombre: req.session.usuario,
                    session: req.session.loggedin,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    correo: req.session.correo,
                    mensaje: 'No hay imágenes disponibles para este producto'
                });
            }
        } else {
            res.render('producto', {
                mensaje: 'El producto no existe',
                nombre: req.session.usuario,
                session: req.session.loggedin,
                usuario: req.session.idusuario,
                noti: req.session.numnoti,
                correo: req.session.correo,
            });
        }
    } catch (err) {
        console.error('Error al ejecutar las consultas', err);
        res.status(500).send('Error al obtener los datos: ' + err);
    }
    } else {
        res.render('index', {
            session: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});

//Ventanada de edit
controller.get('/subir-fotos/:idproducto', async (req, res) => {
    const id = req.params.idproducto;
    if (req.session.loggedin) {
    try {
        // Verificar si el nombre de usuario ya existe en la base de datos
        const queryCheckUser = `SELECT * FROM productos WHERE idproducto = $1`;
        const valuesCheckUser = [id]; // Usua es el nombre de usuario
        const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

        if (resultCheckUser.rowCount > 0) {
            const queryCheckUser2 = `SELECT * FROM imagenesproductos WHERE producto = $1`;
            const valuesCheckUser2 = [id]; // Usua es el nombre de usuario
            const resultCheckUser2 = await client.query(queryCheckUser2, valuesCheckUser2);

            if (resultCheckUser2.rowCount > 0) {
                res.render('subir-fotos', {
                    inicio: true,
                    pag: 'subir-fotos',
                    productos: resultCheckUser.rows,
                    imagenes: resultCheckUser2.rows,
                    nombre: req.session.usuario,
                    correo: req.session.correo,
                    noti: req.session.numnoti,
                    usuario: req.session.idusuario,
                    session: req.session.loggedin
                });
            } else {
                res.render('subir-fotos', {
                    inicio: true,
                    pag: 'subir-fotos',
                    productos: resultCheckUser.rows,
                    imagenes: [], // Si no hay imágenes, pasar un array vacío
                    nombre: req.session.usuario,
                    correo: req.session.correo,
                    usuario: req.session.idusuario,
                    noti: req.session.numnoti,
                    session: req.session.loggedin,
                    mensaje: 'No hay imágenes disponibles para este producto'
                });
                
            }
        } else {
            console.log(id)
        }
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al insertar los datos: ' + err);
    }
} else {
    res.render('index', {
        session: false,
        nombre: 'Acceso no autorizado',
        correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
    });
}
});

// Ventana Usuarios
controller.get('/usuarios', async (req, res) => {
    if (req.session.loggedin) {
        try {
            const result = await client.query(`SELECT * FROM usuarios WHERE status = 1;`);
            res.render('usuarios', {
                inicio: true,
                pag: 'Usuarios',
                results: result.rows,
                nombre: req.session.usuario,
                usuario: req.session.idusuario,
                noti: req.session.numnoti,
                correo: req.session.correo
            });
        } catch (err) {
            console.error('Error al ejecutar la consulta', err);
            res.status(500).send('Error al obtener los datos');
        }
    } else {
        res.render('usuarios', {
            inicio: false,
            nombre: 'Acceso no autorizado',
            correo: 'Debes estar registrado e iniciar sesión para acceder a esta página'
        });
    }
});

function numeroAleatorioGrande() {
    const min = 1n; // El mínimo valor
    const max = 92233720n; // El máximo valor permitido

    // Generamos un número aleatorio entre min y max
    return min + (BigInt(Math.floor(Math.random() * Number(max - min + 1n))));
}

function numeroAleatorioGrande() {
    const min = 1n; // El mínimo valor
    const max = 92233720n; // El máximo valor permitido

    // Generamos un número aleatorio entre min y max
    return min + (BigInt(Math.floor(Math.random() * Number(max - min + 1n))));
}


controller.use('/', require ('./forms'));
controller.use('/', require ('./imagenes'));

module.exports = controller;

