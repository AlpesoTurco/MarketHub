const express = require('express');
const imagenes = express();
const { client } = require('./database/db');
const path = require('path');
const multer = require('multer');

let nombreArchivoAsignado; // Variable para almacenar el nombre asignado al archivo

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/img/');
    },
    filename: function (req, file, cb) {
        nombreArchivoAsignado = file.fieldname + '-' + Date.now();
        cb(null, nombreArchivoAsignado + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

imagenes.post('/uploadArchivo', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No se ha subido ningún archivo.');
    }

    const producto = req.body.idproducto;
    const extension = path.extname(req.file.originalname);
    const rutaArchivo = '/resources/img/' + nombreArchivoAsignado + extension;
    let principal = true;
    let orden = 0;

    try {
        // Contar imágenes
        const queryCounts = `SELECT * FROM imagenesproductos WHERE producto = $1`;
        const valuesCounts = [producto];
        const resultCounts = await client.query(queryCounts, valuesCounts);

        if (resultCounts.rowCount > 0) {
            orden = resultCounts.rowCount + 1; // Ajuste en el número de orden
            principal = false;
        }

        const queryInsertUser = `INSERT INTO imagenesproductos (producto, urlimagen, esprincipal, orden) 
            VALUES ($1, $2, $3, $4)`;
        const valuesInsertUser = [producto, rutaArchivo, principal, orden];
        const resultInsertUser = await client.query(queryInsertUser, valuesInsertUser);

        if (resultInsertUser.rowCount > 0) {
          const queryCheckUser = `SELECT * FROM productos WHERE idproducto = $1`;
          const valuesCheckUser = [producto]; // Usua es el nombre de usuario
          const resultCheckUser = await client.query(queryCheckUser, valuesCheckUser);

          if (resultCheckUser.rowCount > 0) {
            const queryCheckUser2 = `SELECT * FROM imagenesproductos WHERE producto = $1`;
            const valuesCheckUser2 = [producto]; // Usua es el nombre de usuario
            const resultCheckUser2 = await client.query(queryCheckUser2, valuesCheckUser2);

            if (resultCheckUser2.rowCount > 0) {
              res.render('subir-fotos', {
                pag: 'subir-fotos',
                nombre: req.session.usuario,
                session: req.session.loggedin,
                correo: req.session.correo,
                usuario: req.session.idusuario,
                noti: req.session.numnoti,
                productos: resultCheckUser.rows,
                imagenes: resultCheckUser2.rows,
                alert: true,
                alertTitle: "Imagen Agregada",
                alertMessage: "Una nueva foto para promocionar",
                alertIcon: "success",
                showConfirmButton: false,
                timer: 2000,
                ruta: 'subir-fotos/'+producto
              });
            } else {
                res.render('subir-fotos', {
                  pag: 'subir-fotos',
                  nombre: req.session.usuario,
                  session: req.session.loggedin,
                  correo: req.session.correo,
                  usuario: req.session.idusuario,
                  noti: req.session.numnoti,
                  productos: resultCheckUser.rows,
                  imagenes: [],
                  alert: true,
                  alertTitle: "Imagen Agregada",
                  alertMessage: "Una nueva foto para promocionar",
                  alertIcon: "success",
                  showConfirmButton: false,
                  timer: 2000,
                  ruta: 'subir-fotos/'+producto,
                  mensaje: 'No hay imágenes disponibles para este producto'
                });
                
            }
          } else {
              console.log(id)
          } //Hasta aqui
        } else {
            res.status(500).send('Error al insertar los datos');
        }
    } catch (err) {
        console.error('Error al ejecutar la consulta', err);
        res.status(500).send('Error al insertar los datos: ' + err);
    }
});

module.exports = imagenes;
