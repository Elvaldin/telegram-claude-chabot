/* ======= Datos de los tutoriales ======= */
const TUTORIALES ={
    retirar: {
        titulo: "Retirar dinero",
        pasos: [
            {emoji: "🏧", titulo: "Busque un cajero seguro",
                texto: "Use el cajero que está dentro del banco o en un lugar con gente y buena luz. Evite cajeros solitarios o de noche",
                consejo: "Si puede, vaya acompañado de un familiar de confianza"
            },
            {emoji: "💳", titulo: "Inserte su tarjeta",
                texto: "Meta la tarjeta en la ranura con el chip dorado hacia adentro y hacia arriba. La pantalla le dará la bienvenida.",
                alerta: "Si la ranura se ve floja o con piezas extrañas encima, No use ese cajero."
            },
            {emoji: "🔢", titulo: "Escriba su NIP tapándolo",
                texto: "Escriba su clave de 4 números. Tape con la otra mano mientras lo hace.",
                alerta: "Nadie debe de ver su NIP. Ni la persona detras de usted, ni alguien que diga ser del banco."
            },
            {emoji: "👆", titulo: "Eliga retiro y la cantidad",
                texto: "Toque el botón que dice «Retiro» o «Retirar efectivo». Después toque la cantidad que desea, por ejemplo 500 0 1,000.",
                consejo: "Si la cantidad que quiere no aparece, toque «Otra cantidad» y escribala."
            },
            {emoji: "💵", titulo: "Tome su dinero y su tarjeta",
                texto: "Primero salen los billetes y luego la tarjeta (o al revés, según el banco). Guarde TODO antes de retirarse: dinero, tarjeta y recibo.",
                consejo: "No cuente dinero a la vista de todos. Guárdelo y cuéntelo en un lugar seguro."
            },
            {emoji: "✅", titulo: "!Listo¡ verifique con calma",
                texto: "Ya en casa, revise que la cantidad retirada sea la correcta en su recibo. Si algo no cuadra, llame al número que está al reverso de su tarjeta.",
                consejo: "Guarde sus recibos en un solo lugar, como sobre, para llevar su cuentas."
            }
        ]
    },

depositar: {
    titulo: "Depositar dinero",
    pasos:[
        {emoji: "🤔", titulo: "Eliga cajero o ventanilla",
            texto: "Puede depositar en el cajero automático que reciba efectivo, o en la ventanilla con un cajero humano. Si es su primera vez, la ventanilla es más fácil.",
            consejo: "En la ventanilla, el personal del banco tiene la obligación de ayudarle con paciencia."
            },
        {emoji: "🪪", titulo: "Prepare para lo necesario",
            texto: "Lleve su tarjeta o el número de cuenta a donde va a depositar, y el dinero contando desde casa.",
            consejo: "Cuente el dinero en su casa, no en la fila del banco."
            },
        {emoji: "💳", titulo: "En el cajero: inserte tarjeta y NIP",
            texto: "Meta su tarjeta, escriba su NIP tapando el teclado, y toque el botón «Depósito» en la pantalla.",
            consejo: "Recuerde: nunca diga su NIP a nadie, ni lo escriba en papeles que carga con usted"
            },
        {emoji: "💵", titulo: "Meta los billetes en la ranura",
            texto: "El cajero abrirá una ranura ancha. Coloque los billetes estirados, sin clips ni ligas. La máquina los cuenta sola. ",
            consejo: "Si la máquina rechaza un billete, no se preocupe: revíselo, estirelo y vuelva a intentar"
            },
        {emoji: "🖥️", titulo: "Confirma la cantidad en la pantalla",
            texto: "La pantalla mostrará cuánto contó la máquina. Si es correcto, toque «Confirmar». Si no, toque «Cancelar» y recupere su dinero.",
            alerta: "No toque «Confrimar» si la cantidad de pantalla no es la que usted metió."
            },
        {emoji: "🧾", titulo: "Guarde su comprobante",
            texto: "Tome su recibo y su tarjeta. Ese papel es la prueba de sus depósito: guárdelo hasta ver el dinero reflejado en su cuenta",
            consejo: "Si el depositó en ventanilla, revise el comprobante antes de retirarse del mostrador"
            }
        ]
    }
};

const TEXTO_FRAUDES = "Reglas de oro para evitar fraudes. Uno: su NIP es secreto, el banco nunca se lo pedirá. Dos: no acepte ayuda de extraños en el cajero. Tres: si le llaman con premios o problemas urgentes, cuelgue y llame usted al número de su tarjeta. Cuatro: no toque enlaces que lleguen por mensajes. Cinco: ante la duda, consulte con un familiar de confianza. Nadie que lo apure es de fiar";

/* ====== Estado ===== */
let tutorialActual = null;
let pasoActual = 0;
let velocidadVoz =0.9;
let vozEs = null;

/* Elegir una voz en español si existe */
function cargarVoz(){
    const voces = speechSynthesis.getVoices();
    vozEs = voces.find(v => v.lang && v.lang.toLowerCase().startsWith("es")) || null;
}
if ("speechSynthesis" in window){
    cargarVoz();
    speechSynthesis.onvoiceschanged = cargarVoz;
}

/* ========= VOZ ========= */
let botonHablando = null;
function hablar(texto, boton){
    if(!("speechSynthesis" in window)){
        alert("Este navegador no tiene lector de voz");
        return;
    }
    /* Si está hablando, detener */
    if(speechSynthesis.speaking){
        speechSynthesis.cancel();
        if (botonHablando){resetBoton(botonHablando); botonHablando = null; }
        return;
    }
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = "es-MX";
    if (vozEs) u.voice = vozEs;
    u.rate = velocidadVoz;
    u.onend = () => { if (boton){resetBoton(boton); } botonHablando = null; };
    if (boton) {
        boton.classList.add("hablando");
        boton.dataset.original = boton.innerHTML;
        boton.innerHTML = "⏹️ Detener voz";
        botonHablando = boton
    }
    speechSynthesis.speak(u);
}
function resetBoton(b){
    b.classList.remove("hablando");
    if (b.dataset.original) b.innerHTML = b.dataset.original;
}

/* ===== NAVEGACIÓN ===== */
const vistas =["inicio", "tutorial", "fraudes", "ajustes"];
function mostrarSolo(nombre){
    speechSynthesis.cancel();
    if (botonHablando){ resetBoton(botonHablando); botonHablando = null; }
    vistas.forEach(v => document.getElementById("vista-" + v).classList.toggle("oculto", v!==nombre));
    document.getElementById("botonVolver").classList.toggle("oculto", nombre==="inicio");
}
function irInicio(){
    mostrarSolo("inicio");
    document.getElementById("tituloBarra").textContent = "MayorInn";
}
function irVista(nombre, titulo){
    mostrarSolo(nombre);
    document.getElementById("tituloBarra").textContent = titulo;
}

/* ======== TUTORIALES ======== */
function abrirTutorial(clave){
    tutorialActual = TUTORIALES[clave];
    pasoActual = 0;
    mostrarSolo("tutorial");
    document.getElementById("tituloBarra").textContent = tutorialActual.titulo;
    pintarPaso();
}
function pintarPaso(){
    const total = tutorialActual.pasos.length;
    const p = tutorialActual.pasos[pasoActual];
    document.getElementById("textoProgreso").textContent = "Paso " + (pasoActual + 1) + " de " + total;
    document.getElementById("barraProgreso").style.width = ((pasoActual + 1) / total * 100) + "%"; 
    document.getElementById("numeroPaso").textContent = pasoActual + 1;
    document.getElementById("emojiPaso").textContent = p.emoji;
    document.getElementById("tituloPaso").textContent = p.titulo;
    document.getElementById("textoPaso").textContent = p.texto;

    const consejo = document.getElementById("consejoPaso");
    consejo.classList.toggle("oculto", !p.consejo);
    consejo.innerHTML = p.consejo ? " 💡 <b> Consejo: </b>" + p.consejo : "";

    const alerta = document.getElementById("alertaPaso");
    alerta.classList.toggle ("oculto", !p.alerta);
    alerta.innerHTML = p.alerta ? " ⚠️ " + p.alerta : "";

    document.getElementById("botonAnterior").disabled = (pasoActual == 0);
    const botonSiguente = document.getElementById("botonSiguiente");
    botonSiguente.textContent = (pasoActual === total - 1) ? "Terminar ✅" : "Siguiente ➡️";
}
function cambiarPaso(dir){
    speechSynthesis.cancel();
    if (botonHablando){ resetBoton(botonHablando); botonHablando = null; }
    const total = tutorialActual.pasos.length;
    if (pasoActual === total - 1 && dir === 1) { irInicio (); return; }
    pasoActual = Math.min (Math.max(pasoActual + dir, 0), total - 1);
    pintarPaso();
}
function escucharPaso(boton){
    const p = tutorialActual.pasos[pasoActual];
    let texto = "Paso " + (pasoActual + 1) + " . " + p.titulo + " . " + p.texto;
    if (p.consejo) texto += " Consejo " + p.consejo;
    if (p.alerta) texto += " Atención " + p.alerta;
    hablar(texto, boton);
}

/* ==== AJUSTES ==== */
function marcoActivo(grupoId, boton){
    document.querySelectorAll("#" + grupoId + " .boton-opcion" ). forEach(b => b.classList.remove("activo"));
    boton.classList.add("activo");
}
function ponerTamano(px, boton){
    document.documentElement.style.setProperty("--fs-base", px + "px");
    marcoActivo("opcionesTexto", boton);
}
function ponerContraste(encendido, boton){
    document.getElementById("pantalla").classList.toggle("contraste", encendido);
    marcoActivo("opcionesContraste", boton);
}
function ponerVelocidad(v, boton){
    velocidadVoz = v;
    marcoActivo("opcionesVoz", boton);
}

document.documentElement.style.setProperty("--fs-base", "23px")