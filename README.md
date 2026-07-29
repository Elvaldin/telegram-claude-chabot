# MayorInn 🏦

**MayorInn** es un asistente web que enseña a personas mayores a usar cajeros automáticos y realizar operaciones bancarias básicas, paso a paso y con apoyo de voz — para que puedan hacerlo con confianza, sin depender de desconocidos y sin caer en fraudes.

![Demo de MayorInn](MayorInn.gif)

> MayorInn **no es un banco**. Nunca pide tarjeta, NIP ni datos personales — solo enseña.

## Motivación

Muchos adultos mayores evitan usar cajeros automáticos por miedo a equivocarse o a ser víctimas de fraude, y terminan pidiendo ayuda a desconocidos, lo que los expone a riesgos reales. MayorInn busca darles autonomía con instrucciones simples, lectura en voz alta y una interfaz pensada para ser fácil de leer y usar.

## Funcionalidades

- **Tutoriales paso a paso** para retirar y depositar dinero en cajero o ventanilla, con emojis, consejos y alertas de seguridad en cada paso.
- **Lectura en voz alta** de cada pantalla y cada paso, usando la Web Speech API del navegador.
- **Reglas de oro contra el fraude** (NIP secreto, no aceptar ayuda de extraños, cuidado con llamadas y enlaces falsos, etc.).
- **Ajustes de accesibilidad**: tamaño de letra (normal / grande / muy grande), alto contraste y velocidad de la voz.
- Interfaz simulando una pantalla de celular, para practicar en un entorno familiar.

## Tecnologías

- HTML, CSS y JavaScript vanilla (sin frameworks ni dependencias).
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) (`SpeechSynthesisUtterance`) para la voz.

## Cómo probarlo

Solo abrí `index.html` en tu navegador — no requiere instalación ni build:

```bash
open index.html
```

## Demo en vivo

https://elvaldin.github.io/mayorinn/
