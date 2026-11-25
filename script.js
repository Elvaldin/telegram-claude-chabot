/* ======= Datos de los tutoriales ======= */
const TUTORIALES ={
    retirar: {
        titulo: "Retirar dinero",
        pasos: [
            {emoji: "🏧", titulo: "Busque un cajero seguro",
                texto: "Use el cajero que está dentro del banco o en un lugar con gente y buena luz. Evite cajeros solitarios o de noche.",
                consejo: "Si puede, vaya acompañado de un familiar de confianza."
            },
            {emoji: "💳", titulo: "Inserte su tarjeta",
                texto: "Meta la tarjeta en la ranura con el chip dorado hacia adentro y hacia arriba. La pantalla le dará la bienvenida.",
                alerta: "Si la ranura se ve floja o con piezas extrañas encima, no use ese cajero."
            },
            {emoji: "🔢", titulo: "Escriba su NIP tapándolo",
                texto: "Escriba su clave de 4 números. Tape con la otra mano mientras lo hace.",
                alerta: "Nadie debe ver su NIP: ni la persona detrás de usted, ni alguien que diga ser del banco."
            },
            {emoji: "👆", titulo: "Elija retiro y la cantidad",
                texto: "Toque el botón que dice «Retiro» o «Retirar efectivo». Después toque la cantidad que desea, por ejemplo 500 o 1,000.",
                consejo: "Si la cantidad que quiere no aparece, toque «Otra cantidad» y escríbala."
            },
            {emoji: "💵", titulo: "Tome su dinero y su tarjeta",
                texto: "Primero salen los billetes y luego la tarjeta (o al revés, según el banco). Guarde TODO antes de retirarse: dinero, tarjeta y recibo.",
                consejo: "No cuente dinero a la vista de todos. Guárdelo y cuéntelo en un lugar seguro."
            },
            {emoji: "✅", titulo: "¡Listo! Verifique con calma",
                texto: "Ya en casa, revise que la cantidad retirada sea la correcta en su recibo. Si algo no cuadra, llame al número que está al reverso de su tarjeta.",
                consejo: "Guarde sus recibos en un solo lugar, como un sobre, para llevar sus cuentas."
            }
        ]
    },

depositar: {
    titulo: "Depositar dinero",
    pasos:[
        {emoji: "🤔", titulo: "Elija cajero o ventanilla",
            texto: "Puede depositar en el cajero automático que reciba efectivo, o en la ventanilla con un cajero humano. Si es su primera vez, la ventanilla es más fácil.",
            consejo: "En la ventanilla, el personal del banco tiene la obligación de ayudarle con paciencia."
            },
        {emoji: "🪪", titulo: "Prepare lo necesario",
            texto: "Lleve su tarjeta o el número de cuenta a donde va a depositar, y el dinero ya contado desde casa.",
            consejo: "Cuente el dinero en su casa, no en la fila del banco."
            },
        {emoji: "💳", titulo: "En el cajero: inserte tarjeta y NIP",
            texto: "Meta su tarjeta, escriba su NIP tapando el teclado, y toque el botón «Depósito» en la pantalla.",
            consejo: "Recuerde: nunca diga su NIP a nadie, ni lo escriba en papeles que carga con usted."
            },
        {emoji: "💵", titulo: "Meta los billetes en la ranura",
            texto: "El cajero abrirá una ranura ancha. Coloque los billetes estirados, sin clips ni ligas. La máquina los cuenta sola. ",
            consejo: "Si la máquina rechaza un billete, no se preocupe: revíselo, estírelo y vuelva a intentar."
            },
        {emoji: "🖥️", titulo: "Confirme la cantidad en la pantalla",
            texto: "La pantalla mostrará cuánto contó la máquina. Si es correcto, toque «Confirmar». Si no, toque «Cancelar» y recupere su dinero.",
            alerta: "No toque «Confirmar» si la cantidad en pantalla no es la que usted metió."
            },
        {emoji: "🧾", titulo: "Guarde su comprobante",
            texto: "Tome su recibo y su tarjeta. Ese papel es la prueba de su depósito: guárdelo hasta ver el dinero reflejado en su cuenta.",
            consejo: "Si depositó en ventanilla, revise el comprobante antes de retirarse del mostrador."
            }
        ]
    }
};

const TEXTO_FRAUDES = "Reglas de oro para evitar fraudes. Uno: su NIP es secreto, el banco nunca se lo pedirá. Dos: no acepte ayuda de extraños en el cajero. Tres: si le llaman con premios o problemas urgentes, cuelgue y llame usted al número de su tarjeta. Cuatro: no toque enlaces que lleguen por mensajes. Cinco: no dé códigos que le lleguen por mensaje. Seis: ante la duda, consulte con un familiar de confianza. Nadie que lo apure es de fiar.";

const TEXTO_INICIO = "Hola. Bienvenido a MayorInn. Toque uno de los botones grandes. Puede aprender a retirar dinero, a depositar dinero, qué papeles llevar al banco, qué significan las palabras del banco, o cómo protegerse de fraudes. En ajustes puede hacer la letra más grande. Si necesita ayuda, toque el botón Pida ayuda, abajo de la pantalla.";

/* ====== Estado ===== */
let tutorialActual = null;
let pasoActual = 0;
let velocidadVoz = 0.9;
let vozEs = null;
const HAY_VOZ = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

/* Sin voz: se ocultan los botones "Escuchar" en lugar de mostrar un alert() */
if (!HAY_VOZ){
    document.documentElement.classList.add("sin-voz");
    document.getElementById("avisoSinVoz")?.classList.remove("oculto");
}

/* Elegir una voz en español: primero de México, luego cualquier español */
function cargarVoz(){
    const voces = speechSynthesis.getVoices();
    const es = voces.filter(v => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith("es"));
    vozEs = es.find(v => v.lang.toLowerCase().replace("_", "-") === "es-mx")
         || es.find(v => /-(us|419|ar|co|cl|pe)$/i.test(v.lang.replace("_", "-")))
         || es[0] || null;
}
if (HAY_VOZ){
    /* Chrome sigue leyendo la cola de la página anterior tras recargar: se limpia al abrir */
    speechSynthesis.cancel();
    cargarVoz();
    if ("onvoiceschanged" in speechSynthesis) speechSynthesis.onvoiceschanged = cargarVoz;
}

/* ========= VOZ ========= */
let botonHablando = null;
let turnoVoz = 0;          // evita que eventos de una lectura cancelada afecten a la siguiente
let frasesEnCurso = [];    // Chrome "olvida" (recolecta) los SpeechSynthesisUtterance y entonces
                           // nunca dispara onend: guardarlos evita que el botón se quede trabado
let vigilante = null;

function detenerVoz(){
    turnoVoz++;
    frasesEnCurso = [];
    clearInterval(vigilante);
    if (HAY_VOZ) speechSynthesis.cancel();
    if (botonHablando){ resetBoton(botonHablando); botonHablando = null; }
}

/* Los emojis se leen como "cara sonriente", "altavoz"...: se quitan antes de hablar */
function limpiarParaVoz(texto){
    return texto.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}️‍⃣]/gu, "")
                .replace(/[«»"]/g, "")
                .replace(/\s+/g, " ").trim();
}

/* Chrome corta lecturas largas (~15 s), así que se lee frase por frase */
function dividirEnFrases(texto){
    return texto.match(/[^.!?¡¿:]+[.!?:]*/g)?.map(f => f.trim()).filter(Boolean) || [texto];
}

function hablar(texto, boton){
    if (!HAY_VOZ) return; // los botones ya están ocultos (clase .sin-voz)
    const estabaHablando = botonHablando !== null;
    const mismoBoton = botonHablando === boton;
    detenerVoz();
    /* Tocar de nuevo el mismo botón solo detiene la voz */
    if (estabaHablando && mismoBoton) return;

    const turno = turnoVoz;
    const terminar = () => {
        if (turno !== turnoVoz) return;
        clearInterval(vigilante);
        frasesEnCurso = [];
        if (boton) resetBoton(boton);
        botonHablando = null;
    };

    frasesEnCurso = dividirEnFrases(limpiarParaVoz(texto)).map((frase, i, todas) => {
        const u = new SpeechSynthesisUtterance(frase);
        u.lang = vozEs ? vozEs.lang : "es-MX";
        if (vozEs) u.voice = vozEs;
        u.rate = velocidadVoz;
        if (i === todas.length - 1) u.onend = terminar;
        u.onerror = e => { if (e.error !== "interrupted" && e.error !== "canceled") terminar(); };
        return u;
    });

    if (boton){
        boton.classList.add("hablando");
        boton.dataset.original = boton.innerHTML;
        boton.innerHTML = '<span aria-hidden="true">⏹️</span> Detener voz';
        botonHablando = boton;
    }

    /* Pequeña espera tras cancel(): en Chrome/Edge, hablar justo después de cancelar
       a veces descarta la primera frase. */
    setTimeout(() => {
        if (turno !== turnoVoz) return;
        speechSynthesis.resume(); // Safari/Chrome pueden quedar en pausa tras cambiar de pestaña
        frasesEnCurso.forEach(u => speechSynthesis.speak(u));
        /* Red de seguridad: si ningún evento llega, el botón no se queda en "Detener voz" */
        vigilante = setInterval(() => {
            if (!speechSynthesis.speaking && !speechSynthesis.pending) terminar();
        }, 1000);
    }, 80);
}
function resetBoton(b){
    b.classList.remove("hablando");
    if (b.dataset.original) b.innerHTML = b.dataset.original;
}

/* Lee el texto visible de una pantalla (papeles, glosario) */
function escucharVista(nombre, boton){
    const partes = [...document.querySelectorAll("#vista-" + nombre + " .intro-seccion, #vista-" + nombre + " .leer")]
        .map(el => [...el.querySelectorAll("h3, dt, dd, li")].map(x => x.textContent.trim()).join(". ") || el.textContent.trim());
    hablar(partes.join(". ").replace(/\.\./g, "."), boton);
}

/* Al salir o esconder la página se detiene la voz */
window.addEventListener("pagehide", detenerVoz);
document.addEventListener("visibilitychange", () => { if (document.hidden) detenerVoz(); });

/* ===== NAVEGACIÓN ===== */
const vistas = ["inicio", "tutorial", "papeles", "glosario", "fraudes", "ajustes"];
function mostrarSolo(nombre){
    detenerVoz();
    vistas.forEach(v => document.getElementById("vista-" + v).classList.toggle("oculto", v !== nombre));
    document.getElementById("botonVolver").classList.toggle("oculto", nombre === "inicio");
    document.getElementById("vista-" + nombre).scrollTop = 0;
}
/* El botón que se tocó desaparece al cambiar de pantalla; sin esto el foco cae en <body>
   y quien usa teclado o lector de pantalla se pierde. Se lleva al título de la pantalla. */
function enfocarTitulo(texto){
    const t = document.getElementById("tituloBarra");
    t.textContent = texto;
    t.focus({ preventScroll: true });
}
function irInicio(){
    mostrarSolo("inicio");
    enfocarTitulo("MayorInn");
}
function irVista(nombre, titulo){
    mostrarSolo(nombre);
    enfocarTitulo(titulo);
}

/* ======== TUTORIALES ======== */
function abrirTutorial(clave){
    tutorialActual = TUTORIALES[clave];
    pasoActual = 0;
    mostrarSolo("tutorial");
    pintarPaso();
    enfocarTitulo(tutorialActual.titulo);
}
function pintarPaso(){
    const total = tutorialActual.pasos.length;
    const p = tutorialActual.pasos[pasoActual];
    document.getElementById("textoProgreso").textContent = "Paso " + (pasoActual + 1) + " de " + total;
    document.getElementById("barraProgreso").style.width = ((pasoActual + 1) / total * 100) + "%";
    const barra = document.getElementById("progresoBarra");
    barra.setAttribute("aria-valuemax", total);
    barra.setAttribute("aria-valuenow", pasoActual + 1);
    document.getElementById("vista-tutorial").scrollTop = 0; // cada paso se lee desde arriba
    document.getElementById("numeroPaso").textContent = pasoActual + 1;
    document.getElementById("emojiPaso").textContent = p.emoji;
    document.getElementById("tituloPaso").textContent = p.titulo;
    document.getElementById("textoPaso").textContent = p.texto;

    const consejo = document.getElementById("consejoPaso");
    consejo.classList.toggle("oculto", !p.consejo);
    consejo.innerHTML = p.consejo ? "💡 <b>Consejo:</b> " + p.consejo : "";

    const alerta = document.getElementById("alertaPaso");
    alerta.classList.toggle("oculto", !p.alerta);
    alerta.innerHTML = p.alerta ? "⚠️ <b>Atención:</b> " + p.alerta : "";

    document.getElementById("botonAnterior").disabled = (pasoActual === 0);
    const botonSiguiente = document.getElementById("botonSiguiente");
    botonSiguiente.innerHTML = (pasoActual === total - 1)
        ? 'Terminar <span aria-hidden="true">✅</span>'
        : 'Siguiente <span aria-hidden="true">➡️</span>';
}
function cambiarPaso(dir){
    detenerVoz();
    const total = tutorialActual.pasos.length;
    if (pasoActual === total - 1 && dir === 1){ irInicio(); return; }
    pasoActual = Math.min(Math.max(pasoActual + dir, 0), total - 1);
    pintarPaso();
}
function escucharPaso(boton){
    const p = tutorialActual.pasos[pasoActual];
    let texto = "Paso " + (pasoActual + 1) + ". " + p.titulo + ". " + p.texto;
    if (p.consejo) texto += " Consejo: " + p.consejo;
    if (p.alerta) texto += " Atención: " + p.alerta;
    hablar(texto, boton);
}

/* ==== AJUSTES (se guardan en este navegador) ==== */
function guardarAjuste(clave, valor){
    try { localStorage.setItem("mayorinn." + clave, String(valor)); } catch (e) {}
}
function leerAjuste(clave){
    try { return localStorage.getItem("mayorinn." + clave); } catch (e) { return null; }
}
function marcarActivo(grupoId, boton){
    document.querySelectorAll("#" + grupoId + " .boton-opcion").forEach(b => {
        b.classList.remove("activo");
        b.setAttribute("aria-pressed", "false");
    });
    boton.classList.add("activo");
    boton.setAttribute("aria-pressed", "true");
}
function ponerTamano(px, boton){
    document.documentElement.style.setProperty("--fs-base", px + "px");
    marcarActivo("opcionesTexto", boton);
    guardarAjuste("tamano", px);
}
function ponerContraste(encendido, boton){
    document.getElementById("pantalla").classList.toggle("contraste", encendido);
    marcarActivo("opcionesContraste", boton);
    guardarAjuste("contraste", encendido);
}
function ponerVelocidad(v, boton, demostrar = true){
    velocidadVoz = v;
    marcarActivo("opcionesVoz", boton);
    guardarAjuste("velocidad", v);
    /* Que la persona oiga el cambio en el momento */
    if (demostrar && HAY_VOZ) hablar("Así se escucha la voz ahora.");
}

/* Restaurar los ajustes guardados al abrir la página */
function restaurarAjustes(){
    const pares = [
        ["tamano", "opcionesTexto", v => ponerTamano(Number(v), botonDe("opcionesTexto", v))],
        ["contraste", "opcionesContraste", v => ponerContraste(v === "true", botonDe("opcionesContraste", v))],
        ["velocidad", "opcionesVoz", v => ponerVelocidad(Number(v), botonDe("opcionesVoz", v), false)],
    ];
    pares.forEach(([clave, grupo, aplicar]) => {
        const v = leerAjuste(clave);
        if (v !== null && botonDe(grupo, v)) aplicar(v);
    });
}
function botonDe(grupoId, valor){
    return document.querySelector("#" + grupoId + ' .boton-opcion[data-valor="' + valor + '"]');
}
restaurarAjustes();

/* ======== ASISTENTE EN LÍNEA ========
   Funciona sin internet ni servidor: responde con textos ya escritos.
   Nunca pide ni guarda datos personales. */
const OPCIONES_ASISTENTE = [
    { id: "retirar",   texto: "💵 ¿Cómo retiro dinero?" },
    { id: "depositar", texto: "🏦 ¿Cómo deposito dinero?" },
    { id: "papeles",   texto: "📂 ¿Qué papeles llevo al banco?" },
    { id: "fraude",    texto: "🚨 Creo que me quieren estafar" },
    { id: "tarjeta",   texto: "💳 El cajero se quedó con mi tarjeta" },
    { id: "dinero",    texto: "🧾 El cajero no me dio el dinero" },
    { id: "letra",     texto: "🔤 Quiero la letra más grande" },
    { id: "persona",   texto: "🙋 Quiero hablar con una persona" },
];

const RESPUESTAS = {
    retirar: {
        texto: "Para retirar dinero: busque un cajero dentro del banco, meta su tarjeta, escriba su NIP tapando el teclado, elija «Retiro» y la cantidad. Guarde dinero, tarjeta y recibo antes de irse. Le enseño cada paso con calma.",
        accion: { etiqueta: "▶️ Ver el paso a paso", hacer: () => { minimizarAsistente(); abrirTutorial("retirar"); } }
    },
    depositar: {
        texto: "Puede depositar en un cajero que reciba efectivo o en la ventanilla. Si es su primera vez, la ventanilla es más fácil: el personal le ayuda. Le enseño cada paso.",
        accion: { etiqueta: "▶️ Ver el paso a paso", hacer: () => { minimizarAsistente(); abrirTutorial("depositar"); } }
    },
    papeles: {
        texto: "Casi siempre le pedirán su identificación oficial vigente, como la INE. Para abrir una cuenta también un comprobante de domicilio reciente y su CURP. Cada banco puede pedir algo distinto, así que conviene llamar antes. Le muestro la lista por trámite.",
        accion: { etiqueta: "📂 Ver papeles por trámite", hacer: () => { minimizarAsistente(); irVista("papeles", "Papeles para el banco"); } }
    },
    fraude: {
        texto: "Mantenga la calma, vamos paso a paso. Uno: no dé su NIP, ni códigos que le lleguen por mensaje. Dos: si es una llamada, cuelgue. Tres: llame usted mismo al número que está al reverso de su tarjeta. Si ya dio algún dato, llame al banco ahora para bloquear su tarjeta.",
        accion: { etiqueta: "🛡️ Ver reglas contra fraudes", hacer: () => { minimizarAsistente(); irVista("fraudes", "Evitar fraudes"); } }
    },
    tarjeta: {
        texto: "No se preocupe, pasa seguido. No acepte ayuda de personas que estén cerca del cajero. Si el cajero está dentro de una sucursal, avise al personal del banco. Si no, llame a su banco desde su teléfono para bloquear la tarjeta. El número viene en su estado de cuenta o en la aplicación del banco."
    },
    dinero: {
        texto: "Guarde el recibo, y anote la fecha, la hora y la dirección del cajero. Luego llame a su banco para hacer una aclaración. Si el banco no le resuelve, puede acudir a la CONDUSEF, que defiende a los usuarios de bancos."
    },
    letra: {
        texto: "Claro. En Ajustes puede hacer la letra más grande, activar el alto contraste y hacer la voz más lenta.",
        accion: { etiqueta: "⚙️ Ir a Ajustes", hacer: () => { minimizarAsistente(); irVista("ajustes", "Ajustes"); } }
    },
    persona: {
        texto: "MayorInn no tiene personal de atención, solo enseña. Para un problema con su cuenta, llame al número que está al reverso de su tarjeta, o vaya a su sucursal y pida ayuda al personal del banco. También puede pedir apoyo a un familiar de confianza."
    },
    nip: {
        texto: "Su NIP es secreto. Nunca lo escriba aquí, ni en ninguna página, mensaje o llamada. Nadie del banco se lo va a pedir."
    },
};

/* Palabras clave para entender lo que la persona escribe (sin acentos y en minúsculas).
   Cada palabra se busca al INICIO de una palabra (así "pin" no coincide con "pintar"
   ni "robo" con "robot"). Las que terminan en "$" deben ser la palabra completa.
   Gana el tema con más coincidencias; en empate, el que aparece primero (más urgente). */
const PALABRAS_CLAVE = {
    tarjeta:   ["se quedo con mi tarjeta", "se trago", "trago", "retuvo", "no me regreso", "no me devolvio", "atorad", "mi tarjeta"],
    dinero:    ["no me dio", "no salio", "no me entrego", "me cobro", "no recibi", "cobro de mas"],
    fraude:    ["fraude", "estaf", "engan", "robar$", "robo$", "robaron", "llamaron", "llamada", "enlace", "link", "premio", "sospech", "codigo"],
    nip:       ["nip$", "pin$", "clave", "contrasena"],
    papeles:   ["papel", "document", "requisit", "ine$", "identificacion", "comprobante de domicilio", "curp", "abrir una cuenta", "pension", "que llevo", "que necesito"],
    depositar: ["deposit", "meter dinero", "ingresar"],
    retirar:   ["retir", "sacar", "efectivo"],
    letra:     ["letra", "grande", "contraste", "no veo", "ver mejor", "voz", "lento", "despacio"],
    persona:   ["persona", "humano", "asesor", "ejecutivo", "hablar con alguien", "telefono"],
};
const REGLAS_CLAVE = Object.entries(PALABRAS_CLAVE).map(([id, palabras]) => [
    id,
    palabras.map(p => new RegExp("(^|[^a-z0-9])" + (p.endsWith("$") ? p.slice(0, -1) + "(?![a-z0-9])" : p)))
]);

function normalizar(t){
    return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}
function entenderDuda(texto){
    const t = normalizar(texto);
    let mejor = null, puntos = 0;
    for (const [id, reglas] of REGLAS_CLAVE){
        const n = reglas.filter(r => r.test(t)).length;
        if (n > puntos){ mejor = id; puntos = n; }
    }
    return mejor;
}

let chatIniciado = false;

/* Mientras el chat está abierto, lo de atrás no se puede tocar ni recorrer con Tab
   (antes el foco "se escapaba" detrás del diálogo aunque decía aria-modal). */
function bloquearFondo(bloquear){
    document.querySelectorAll("#pantalla > :not(#chat), .presentacion").forEach(el => {
        el.inert = bloquear;
        if (bloquear) el.setAttribute("aria-hidden", "true"); else el.removeAttribute("aria-hidden");
    });
}

const TEXTO_BOTON_AYUDA = '<span aria-hidden="true">💬</span> ¿Tiene dudas? Pida ayuda';
const TEXTO_BOTON_SEGUIR = '<span aria-hidden="true">💬</span> Seguir con la ayuda';

/* Saludo + menú de opciones, como en los asistentes en línea */
function iniciarConversacion(){
    document.getElementById("chatMensajes").innerHTML = "";
    mensajeBot("¡Hola! 😊 Soy el asistente de MayorInn. Estoy aquí para ayudarle, sin prisa. Recuerde: nunca le voy a pedir su tarjeta ni su NIP.");
    mensajeBot("¿En qué le puedo ayudar?", null, true);
    mostrarOpciones();
    chatIniciado = true;
}

function abrirAsistente(){
    detenerVoz();
    document.getElementById("chat").classList.remove("oculto");
    document.getElementById("botonAsistente").classList.add("oculto");
    bloquearFondo(true);
    if (!chatIniciado) iniciarConversacion();
    document.getElementById("chatTitulo").focus();
}
/* Esconde la ayuda (sin borrar la conversación) y regresa a la pantalla de atrás */
function ocultarChat(textoBoton){
    detenerVoz();
    document.getElementById("chat").classList.add("oculto");
    bloquearFondo(false);
    const boton = document.getElementById("botonAsistente");
    boton.innerHTML = textoBoton;
    boton.classList.remove("oculto");
    boton.focus();
}
/* –  Minimizar: la conversación se guarda para seguir después */
function minimizarAsistente(){
    ocultarChat(TEXTO_BOTON_SEGUIR);
}
/* ✕  Cerrar: termina la conversación; la próxima vez empieza desde el saludo */
function cerrarAsistente(){
    chatIniciado = false;
    document.getElementById("chatMensajes").innerHTML = "";
    ocultarChat(TEXTO_BOTON_AYUDA);
}
/* ↩  Volver: regresa al menú de preguntas sin cerrar la ayuda */
function volverAlMenuChat(){
    detenerVoz();
    iniciarConversacion();
    document.getElementById("chatMensajes").scrollTop = 0;
}
document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!document.getElementById("chat").classList.contains("oculto")) minimizarAsistente();
    else detenerVoz(); // Escape también calla la voz
});

function agregarAlChat(nodo){
    const lista = document.getElementById("chatMensajes");
    lista.appendChild(nodo);
    lista.scrollTop = lista.scrollHeight;
}
/* Acomoda el chat para que se vea desde el inicio de un elemento (p. ej. la lista de preguntas) */
function mostrarDesde(nodo){
    const lista = document.getElementById("chatMensajes");
    lista.scrollTop += nodo.getBoundingClientRect().top - lista.getBoundingClientRect().top - 12;
}
function mensajeBot(texto, accion, corto = false){
    const caja = document.createElement("div");
    caja.className = "msg msg-bot";
    const p = document.createElement("p");
    p.textContent = texto;
    caja.appendChild(p);
    if (corto){ agregarAlChat(caja); return; } // pregunta corta: sin botón "Escuchar"

    const botones = document.createElement("div");
    botones.className = "msg-botones";
    const escuchar = document.createElement("button");
    escuchar.className = "msg-escuchar";
    escuchar.innerHTML = "🔊 Escuchar";
    escuchar.onclick = () => hablar(texto, escuchar);
    botones.appendChild(escuchar);
    if (accion){
        const b = document.createElement("button");
        b.className = "msg-accion";
        b.textContent = accion.etiqueta;
        b.onclick = accion.hacer;
        botones.appendChild(b);
    }
    caja.appendChild(botones);
    agregarAlChat(caja);
}
function mensajePersona(texto){
    const caja = document.createElement("div");
    caja.className = "msg msg-persona";
    caja.textContent = texto;
    agregarAlChat(caja);
}
function mostrarOpciones(){
    const lista = document.createElement("div");
    lista.className = "chat-opciones";
    OPCIONES_ASISTENTE.forEach(op => {
        const b = document.createElement("button");
        b.className = "chat-opcion";
        b.textContent = op.texto;
        b.onclick = () => elegirOpcion(op);
        lista.appendChild(b);
    });
    /* Última opción, como en la imagen de referencia: lleva a la caja de abajo */
    const escribir = document.createElement("button");
    escribir.type = "button";
    escribir.className = "chat-opcion chat-opcion-escribir";
    escribir.textContent = "✏️ Escribir mi duda";
    escribir.onclick = () => document.getElementById("chatTexto").focus();
    lista.appendChild(escribir);
    agregarAlChat(lista);
}
function botonMasPreguntas(){
    const b = document.createElement("button");
    b.className = "chat-mas";
    b.textContent = "📋 Ver otras preguntas";
    b.onclick = () => {
        detenerVoz();
        b.remove();
        mensajeBot("¿En qué más le puedo ayudar?", null, true);
        const pregunta = document.getElementById("chatMensajes").lastElementChild;
        mostrarOpciones();
        mostrarDesde(pregunta); // se ve la pregunta y la lista desde la primera opción
        document.querySelector("#chatMensajes .chat-opciones:last-of-type .chat-opcion")?.focus({ preventScroll: true });
    };
    agregarAlChat(b);
}
function responder(id){
    detenerVoz();
    const r = RESPUESTAS[id];
    mensajeBot(r.texto, r.accion);
    botonMasPreguntas();
}
function elegirOpcion(op){
    mensajePersona(op.texto);
    responder(op.id);
}
function enviarDuda(e){
    e.preventDefault();
    const campo = document.getElementById("chatTexto");
    const texto = campo.value.trim();
    if (!texto) return;
    campo.value = "";

    /* Si parece un NIP o número de tarjeta, no se muestra ni se guarda */
    if (/\d[\d\s-]{2,}\d/.test(texto) && texto.replace(/\D/g, "").length >= 4){
        mensajePersona(texto.replace(/\d/g, "•"));
        mensajeBot("⚠️ Parece que escribió números. Por su seguridad, nunca escriba su NIP ni el número de su tarjeta aquí ni en ninguna página. Ya lo borré.");
        botonMasPreguntas();
        return;
    }
    mensajePersona(texto);
    const id = entenderDuda(texto);
    if (id){
        responder(id);
    } else {
        mensajeBot("Disculpe, no entendí bien. ¿Me ayuda tocando una de estas opciones?");
        mostrarOpciones();
    }
}
