const pg = require('pg');
const { Client } = pg;

const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE
});

client.connect()
    .then(() => console.log('Conexión a la base de datos establecida correctamente.'))
    .catch(err => console.error('Error al conectar a la base de datos:', err));


//Para cerrar la conexion esta este codigo
// process.on('exit', () => client.end());
module.exports = { client };

