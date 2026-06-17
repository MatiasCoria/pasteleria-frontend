import Auth from "./authStore.js";

const server_local = "https://localhost:3443";

const errorDiv = document.getElementById("error-mensaje");
const respuestaTxt = document.getElementById("respuesta");

function limpiarContainer(elemento) {
  if (elemento) {
    while (elemento.firstChild) {
      elemento.removeChild(elemento.firstChild);
    }
  }
}

function mostrarContainer(container, mensaje, color = "black") {
  limpiarContainer(container);
  const p = document.createElement("p");
  p.style.color = color;
  p.textContent = mensaje;
  container.appendChild(p);
}

function mostrarPanelRol(rol) {
  document.getElementById("vista-login").style.display = "none";
  document.getElementById("logoutBtn").style.display = "block";
  document.getElementById("seccion-productos").style.display = "block";

  document
    .querySelectorAll(".panel-rol")
    .forEach((panel) => (panel.style.display = "none"));

  if (rol === "rol_admin") {
    document.getElementById("panel-admin").style.display = "block";
  } else if (rol === "rol_empleado" || rol === "empleado") {
    document.getElementById("panel-empleado").style.display = "block";
  } else if (rol === "rol_cliente" || rol === "cliente") {
    document.getElementById("panel-cliente").style.display = "block";
  }
}


document.getElementById("loginBtn").addEventListener("click", async () => {
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value;

  if (!user || !pass) {
    errorDiv.textContent = "Por favor complete todos los campos";
    return;
  }

  errorDiv.textContent = "";
  respuestaTxt.textContent = "Procesando informacion...";

  try {
    const response = await fetch(server_local + "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user, password: pass }),
      credentials: "include",
    });

    if (response.ok) {
      const data = await response.json();
      Auth.setToken(data.token);
      respuestaTxt.textContent = `Ingreso exitoso - Rol actual: ${data.user.role}`;
      mostrarPanelRol(data.user.role);
    } else {
      if (response.status === 429) {
        errorDiv.textContent =
          "Demasiados intentos, por favor intente en 20 minutos";
      }

      respuestaTxt.textContent = "Fallo en la autenticacion";
    }
  } catch (error) {
    errorDiv.textContent = "Error al conectar con el servidor";
    respuestaTxt.textContent = "Error de conexión";
    console.error(error);
  }
});


document
  .getElementById("btnVerProductos")
  .addEventListener("click", async () => {
    const token = Auth.getToken();
    const container = document.getElementById("tabla-productos-container");
    if (!container)
      return console.error(
        "Falta tabla-productos-container en el HTML",
      );

    container.textContent = "Cargando productos...";

    try {
      const response = await fetch(`${server_local}/api/productos`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok || !Array.isArray(data) || data.length === 0) {
        limpiarContainer(container);

        const pError = document.createElement("p");
        pError.style.color = "red";
        pError.textContent = "No se encontraron productos o no tienes permisos";

        container.appendChild(pError);
        return;
      }

      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }

      const tablaProductos = document.createElement("table");
      tablaProductos.setAttribute("border", "1");
      tablaProductos.style.width = "100%";
      tablaProductos.style.borderCollapse = "collapse";
      tablaProductos.style.textAlign = "left";
      tablaProductos.style.marginTop = "10px";

      const thead = document.createElement("thead");
      thead.style.backgroundColor = "#f2f2f2";

      const trHead = document.createElement("tr");

      const columnas = ["ID", "Nombre", "Descripción", "Precio"];
      columnas.forEach((textoColumna) => {
        const th = document.createElement("th");
        th.style.padding = "8px";
        th.textContent = textoColumna;
        trHead.appendChild(th);
      });

      thead.appendChild(trHead);
      tablaProductos.appendChild(thead);

      const tbody = document.createElement("tbody");

      data.forEach((prod) => {
        const tr = document.createElement("tr");

        const tdId = document.createElement("td");
        tdId.style.padding = "8px";
        tdId.textContent = prod.id;
        tr.appendChild(tdId);

        const tdNombre = document.createElement("td");
        tdNombre.style.padding = "8px";
        const b = document.createElement("b");
        b.textContent = prod.nombre;
        tdNombre.appendChild(b);
        tr.appendChild(tdNombre);

        const tdDesc = document.createElement("td");
        tdDesc.style.padding = "8px";
        tdDesc.textContent = prod.descripcion;
        tr.appendChild(tdDesc);

        const tdPrecio = document.createElement("td");
        tdPrecio.style.padding = "8px";
        tdPrecio.textContent = `$${prod.precio}`;
        tr.appendChild(tdPrecio);

        tbody.appendChild(tr);
      });

      tablaProductos.appendChild(tbody);

      container.appendChild(tablaProductos);
    } catch (error) {
      console.error(error);

      const pError = document.createElement("p");

      pError.style.color = "red";

      pError.textContent = "Error al cargar los productos";

      container.appendChild(pError);
    }
  });


document
  .getElementById("btnVerProductoPorId")
  .addEventListener("click", async () => {
    const token = Auth.getToken();
    const id = document.getElementById("productId").value.trim();
    const container = document.getElementById("tabla-productos-container");

    if (!id) return alert("Por favor, introduce un ID de producto");
    if (!container)
      return console.error(
        "Falta tabla-productos-container en el HTML",
      );

    mostrarContainer(container, "Buscando producto...");

    try {
      const response = await fetch(`${server_local}/api/productos/${id}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const prod = await response.json();

      if (!response.ok || !prod || prod.message) {
        mostrarContainer(
          container,
          `Producto con ID ${id} no encontrado o sin permisos`,
          "red",
        );
        return;
      }

      limpiarContainer(container);

      const tablaProductosID = document.createElement("table");
      tablaProductosID.setAttribute("border", "1");
      tablaProductosID.style.width = "100%";
      tablaProductosID.style.borderCollapse = "collapse";
      tablaProductosID.style.textAlign = "left";
      tablaProductosID.style.marginTop = "10px";

      const thead = document.createElement("thead");
      thead.style.backgroundColor = "#e2e8f0";
      const trHead = document.createElement("tr");
      ["ID", "Nombre", "Descripción", "Precio"].forEach((texto) => {
        const th = document.createElement("th");
        th.style.padding = "8px";
        th.textContent = texto;
        trHead.appendChild(th);
      });
      thead.appendChild(trHead);
      tablaProductosID.appendChild(thead);

      const tbody = document.createElement("tbody");
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.style.padding = "8px";
      tdId.textContent = prod.id;

      const tdNombre = document.createElement("td");
      tdNombre.style.padding = "8px";
      const b = document.createElement("b");
      b.textContent = prod.nombre;
      tdNombre.appendChild(b);

      const tdDesc = document.createElement("td");
      tdDesc.style.padding = "8px";
      tdDesc.textContent = prod.descripcion;

      const tdPrecio = document.createElement("td");
      tdPrecio.style.padding = "8px";
      tdPrecio.textContent = `$${prod.precio}`;

      tr.appendChild(tdId);
      tr.appendChild(tdNombre);
      tr.appendChild(tdDesc);
      tr.appendChild(tdPrecio);
      tbody.appendChild(tr);
      tablaProductosID.appendChild(tbody);

      container.appendChild(tablaProductosID);
    } catch (error) {
      console.error(error);
      mostrarContainer(
        container,
        "Error al buscar el producto solicitado",
        "red",
      );
    }
  });

document
  .getElementById("btnAgregarProducto")
  .addEventListener("click", async () => {
    const token = Auth.getToken();
    const nombre = document.getElementById("prodNombre").value.trim();
    const descripcion = document.getElementById("prodDescripcion").value.trim();
    const precioInput = document.getElementById("prodPrecio").value;
    const precio = parseFloat(document.getElementById("prodPrecio").value);

    if (!nombre || !descripcion || !precioInput) {
      alert("Todos los campos del producto son obligatorios");
      return;
    }
    if (descripcion.length < 8) {
      alert("La descripción debe tener al menos 8 caracteres");
      return;
    }
    if (isNaN(precio) || precio <= 0) {
      alert("El precio debe ser un número mayor a 0");
      return;
    }

    respuestaTxt.textContent = "Procesando alta de producto...";

    try {
      const response = await fetch(`${server_local}/api/productos`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nombre, descripcion, precio }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Producto agregado con éxito`);
        respuestaTxt.textContent = `Producto "${data.nombre}" guardado de forma segura`;

        document.getElementById("prodNombre").value = "";
        document.getElementById("prodDescripcion").value = "";
        document.getElementById("prodPrecio").value = "";
      } else {
        if (data.errors && data.errors.length > 0) {
          console.log("Errores detallados del backend: ", data.errors);
          const mensajeErrorBackend = data.errors[0].msg;
          alert(`Validación del Backend rechazada: ${mensajeErrorBackend}`);
          respuestaTxt.textContent = `Error: ${mensajeErrorBackend}`;
        } else {
          alert(data.message || "Error al agregar producto");
          respuestaTxt.textContent = "No se pudo guardar el producto";
        }
      }
    } catch (error) {
      console.error(error);
      respuestaTxt.textContent =
        "Error de red al intentar insertar el producto";
    }
  });


document
  .getElementById("btnVerUsuarios")
  .addEventListener("click", async () => {
    const token = Auth.getToken();
    const container = document.getElementById("tabla-usuarios-container");
    if (!container)
      return console.error(
        "Falta tabla-usuarios-container en el HTML",
      );

    mostrarContainer(container, "Cargando usuarios...");

    try {
      const response = await fetch(`${server_local}/api/usuarios`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (
        !response.ok ||
        !data ||
        !Array.isArray(data.usuarios) ||
        data.usuarios.length === 0
      ) {
        mostrarContainer(
          container,
          "No se pudieron cargar los usuarios o el formato es incorrecto",
          "red",
        );
        return;
      }

      limpiarContainer(container);

      const tabla = document.createElement("table");
      tabla.setAttribute("border", "1");
      tabla.style.width = "100%";
      tabla.style.borderCollapse = "collapse";
      tabla.style.textAlign = "left";
      tabla.style.marginTop = "10px";

      const thead = document.createElement("thead");
      thead.style.backgroundColor = "#d1e7dd";
      const trHead = document.createElement("tr");
      ["ID", "Usuario", "Rol asignado"].forEach((texto) => {
        const th = document.createElement("th");
        th.style.padding = "8px";
        th.textContent = texto;
        trHead.appendChild(th);
      });
      thead.appendChild(trHead);
      tabla.appendChild(thead);

      const tbody = document.createElement("tbody");
      data.usuarios.forEach((user) => {
        const tr = document.createElement("tr");

        const tdId = document.createElement("td");
        tdId.style.padding = "8px";
        tdId.textContent = user.id;

        const tdUser = document.createElement("td");
        tdUser.style.padding = "8px";
        tdUser.textContent = user.username;

        const tdRol = document.createElement("td");
        tdRol.style.padding = "8px";
        const badge = document.createElement("span");
        badge.style.background = "#e2e8f0";
        badge.style.padding = "2px 6px";
        badge.style.borderRadius = "4px";
        badge.textContent = user.role;
        tdRol.appendChild(badge);

        tr.appendChild(tdId);
        tr.appendChild(tdUser);
        tr.appendChild(tdRol);
        tbody.appendChild(tr);
      });

      tabla.appendChild(tbody);
      container.appendChild(tabla);
    } catch (error) {
      console.error(error);
      mostrarContainer(
        container,
        "Error de red al intentar obtener usuarios",
        "red",
      );
    }
  });

document
  .getElementById("btnEliminarUsuario")
  .addEventListener("click", async () => {
    const token = Auth.getToken();
    const idUsuario = document.getElementById("deleteUserId").value.trim();

    if (!idUsuario) return alert("Por favor, introduce un ID de usuario");

    try {
      const responseGet = await fetch(`${server_local}/api/usuarios`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await responseGet.json();

      if (responseGet.ok && data && Array.isArray(data.usuarios)) {
        const usuarioAEliminar = data.usuarios.find(
          (user) => String(user.id) === String(idUsuario),
        );

        if (usuarioAEliminar) {
          const rol = usuarioAEliminar.role;
          if (rol === "rol_admin") {
            alert("No se pueden eliminar usuarios con rol admin");
            respuestaTxt.textContent =
              "Intento de borrado de rol admin bloqueado";
            return;
          }
        }
      }

      if (
        !confirm(
          `Estas seguro de que deseas eliminar al usuario con ID ${idUsuario}?`,
        )
      )
        return;

      const responseDelete = await fetch(
        `${server_local}/api/usuarios/${idUsuario}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const dataDelete = await responseDelete.json();

      if (responseDelete.ok) {
        alert(dataDelete.message || "Usuario eliminado con exito.");
        respuestaTxt.textContent = `Usuario ${idUsuario} removido del sistema`;
        document.getElementById("btnVerUsuarios").click();
      } else {
        alert(dataDelete.message || "No se pudo eliminar al usuario");
      }
    } catch (error) {
      console.error(error);
      alert("Error de red al intentar procesar la baja del usuario");
    }
  });


document.getElementById("logoutBtn").addEventListener("click", async () => {
  Auth.clearToken();

  limpiarContainer(document.getElementById("tabla-productos-container"));
  limpiarContainer(document.getElementById("tabla-usuarios-container"));

  document.getElementById("vista-login").style.display = "block";
  document.getElementById("logoutBtn").style.display = "none";
  document.getElementById("seccion-productos").style.display = "none";
  document
    .querySelectorAll(".panel-rol")
    .forEach((panel) => (panel.style.display = "none"));
  respuestaTxt.textContent = "Sesión cerrada";
});
