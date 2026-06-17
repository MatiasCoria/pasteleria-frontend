# API Pastelería - Frontend

Interfaz de usuario para la gestión de empleados, visualización de productos y creación de productos. Este proyecto se conecta con el backend de la API Pastelería.

## Requisitos previos e instalación

Antes de comenzar, tener instalado lo siguiente:
* [Node.js](https://nodejs.org/) (versión LTS recomendada)
* El Backend de la Pastelería corriendo localmente
* Extensión live server desde vscode

## Inicialización
* Para logearse es necesario crear primero los usuarios desde el backend
* Abrir el archivo login.html con 'open with live server'
* Importante: Ya que los certificados son autofirmados es normal que la primera vez diga un err_cert en consola, para que funcione correctamente el login primero debemos acceder al siguiente link: https://localhost:3443/api/auth/login
* Luego abrir configuración avanzada y acceder a localhost (sitio no seguro), para que el navegador así confie en nuestros certificados
