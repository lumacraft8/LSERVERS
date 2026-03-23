<div align="center">
  <img src="https://via.placeholder.com/150/000000/00FFFF?text=LServers" alt="LServers Logo" width="120" />
  <h1>LServers</h1>
  <p><strong>El Gestor Definitivo de Modalidades y VPS</strong></p>
  <p><em>Desarrollado con pasión por SrxMateo & LumaCorpStudio</em></p>

  [![Version](https://img.shields.io/badge/Version-2.0.2_Tactical-cyan.svg)](#)
  [![License](https://img.shields.io/badge/License-MIT-blue.svg)](#)
  [![Platform](https://img.shields.io/badge/OS-Linux_x64-magenta.svg)](#)
  [![Status](https://img.shields.io/badge/Status-Stable-brightgreen.svg)](#)
</div>

<br>

## 🌟 ¿Qué es LServers?

**LServers** es un administrador de procesos en segundo plano de nivel industrial diseñado para superar las capacidades de `screen`, `tmux` y `PM2`. Especialmente afinado para la **creación, despliegue y gestión de servidores de Minecraft (BungeeCord, Velocity, Paper, Spigot)** y aplicaciones backend.

En lugar de requerir comandos complejos, LServers ofrece una experiencia híbrida: comandos rápidos para automatización y un **Mega Panel Interactivo (TUI)** para un control visual absoluto.

---

## 🔥 Características de Élite

*   🚀 **Smart-Workspace:** Crea carpetas listas para usarse y adapta servidores existentes con un solo comando.
*   🧠 **Optimizador Senior:** Aplica automáticamente **Aikar's Flags** y optimizaciones de Garbage Collection (G1GC) según la RAM disponible en tu VPS.
*   🛡️ **Auto-Restart (Resiliencia):** Si tu servidor "crashea", LServers lo detecta y lo reinicia automáticamente en 5 segundos.
*   📊 **Monitoreo en Tiempo Real:** Visualiza el consumo exacto de CPU y RAM de cada modalidad activa.
*   👀 **Live Log Preview:** Observa la consola de tus servidores desde el menú principal sin tener que entrar a la sesión.
*   💾 **Backups Cloud (Nativo):** Comprime y exporta tu servidor a la nube usando APIs directas.
*   🔒 **Persistencia (Systemd):** Sobrevive a los reinicios del VPS. Tus servidores se encenderán solos.

---

## 🛠️ Instalación Rápida

Hemos preparado un script de instalación automatizado. Copia y pega el siguiente comando en tu terminal SSH:

```bash
wget -O install.sh https://raw.githubusercontent.com/TU_USUARIO_GITHUB/LServers/main/install.sh && bash install.sh
```

*(Nota: Asegúrate de descargar el archivo binario `lserver` desde la pestaña **Releases** de este repositorio y colocarlo junto al script si haces una instalación manual).*

---

## 🎮 Guía de Comandos (CLI)

LServers se adapta a tu flujo de trabajo. Aquí tienes el arsenal a tu disposición:

| Comando | Acción | Descripción |
| :--- | :--- | :--- |
| `lserver` | **Mega Panel** | Abre la interfaz gráfica interactiva táctica. |
| `lserver -i` | **Info & Salud** | Muestra el estado vital de tu VPS (RAM, CPU, SWAP) y créditos. |
| `lserver -l` | **Listado Activo** | Muestra una tabla estilo PM2 con el consumo de recursos en vivo. |
| `lserver -c <nombre>` | **Crear Workspace** | Crea una carpeta aislada y la preconfigura para alojar tu servidor. |
| `lserver -a <carpeta>`| **Adaptar & Lanzar** | Escanea la carpeta, detecta el `.jar`, lo optimiza y lo lanza al fondo. |
| `lserver -v <nombre>` | **Ver Terminal** | Entra a la consola del servidor (Attach). **Salida segura: `Ctrl+A` y luego `D`.** |
| `lserver -k <nombre>` | **Kill Seguro** | Detiene el proceso del servidor de forma segura (Previene huérfanos). |
| `lserver -e <nombre>` | **Eliminar** | Borra la modalidad de la lista de LServers (No borra tus archivos). |
| `lserver --startup`   | **Persistencia** | Instala un servicio en Linux para que LServers inicie con tu VPS. |

---

## 🖥️ El Mega Panel Táctico

Si ejecutas simplemente `lserver`, entrarás al **Centro de Comando**.
*   `[N]` **Nueva Modalidad:** Lanza el asistente "Lanzamisiles" para crear o adaptar servidores sin salir de la interfaz.
*   `[ENT]` **Ver:** Conéctate a la consola interactiva del servidor seleccionado.
*   `[B]` **Eliminar:** Menú seguro para borrar configuraciones.
*   `[K]` **Kill:** Apaga el servidor instantáneamente.
*   **Live Preview:** Usa las flechas `↑` `↓` para ver los logs en tiempo real a la derecha.

---

## 🏗️ Arquitectura y Tecnologías

*   **Lenguaje Base:** Node.js v18 (Empaquetado estático con `pkg`).
*   **Terminal Virtual:** `node-pty` (Sockets IPC puros para comunicación bidireccional).
*   **Interfaz Gráfica (TUI):** `blessed` y `blessed-contrib` con renderizado TrueColor.
*   **Monitoreo:** `pidusage` y módulos nativos del OS.

---

## 👨‍💻 Créditos y Licencia

Este software es propiedad intelectual y fue diseñado por:
*   **SrxMateo** (Lead Developer)
*   **LumaCorpStudio** (Design & Architecture)

Distribuido bajo la filosofía de facilitar la vida a la comunidad de administradores de sistemas y servidores de juegos.