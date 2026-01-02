const express = require('express');
const app = express();
const path = require('path');

app.use(express.urlencoded({extended:false}));
app.use(express.json());


const dotenv = require('dotenv');
dotenv.config({path:'./env/.env'});

app.use('/resources', express.static('public'));
app.use('/resources', express.static(__dirname + '/public'));



app.set('view engine', 'ejs')

const bcryptjs = require('bcryptjs');
const { Session } = require('express-session');

const session = require ('express-session');
app.use(session({
    secret: 'secret',
    resave: true,
    saveUninitialized: true
}))

//Solo para confirmar
console.log(__dirname)


//Rutas y controller y ese royo que falta
app.use('/', require ('./controller'));



//Servidor funcionando en el puerto 3000 
app.listen(3000, (req, res) => {
    console.log('Esta corriendo en http://localhost:3000');
});
