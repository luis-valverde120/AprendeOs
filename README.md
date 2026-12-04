# AprendeOS 2

Simulación web de un celular Android educativo construida con Next.js App Router, React y Motion. Incluye arranque animado, bloqueo, escritorio, cajón de apps, recientes, ajustes rápidos y control familiar de demostración.

## Desarrollo

Requiere Node.js 20.9 o superior.

```sh
npm ci
npm run dev
```

Abre http://localhost:3000.

## Comprobaciones y producción

```sh
npm test
npm run build
npm start
```

## Vercel

Importa este repositorio en Vercel. Selecciona **Next.js** y la raíz del repositorio. Usa las opciones automáticas de compilación y salida. La aplicación no necesita variables de entorno para funcionar.

## Qué se puede probar

- Enciclopedia con búsqueda, lecturas y temas relacionados.
- Historia, Física, circuito interactivo, robot programable y experimento del agua.
- Retos con pistas, reintentos y resultado.
- Atlas, libro con punto de lectura y cuaderno con guardado automático.
- PIN de adulto, límite de sesión, aviso de tiempo agotado y nueva sesión autorizada.
- Navegación Atrás, Inicio y Recientes. Toca la barra de estado para los ajustes rápidos.

Los datos se guardan en `localStorage` con la clave `aprendeos-v2`. En el mismo navegador y origen, se importan automáticamente los datos de `aprendeos-v1` si todavía no hay datos V2. Los cambios no se sincronizan entre dispositivos o dominios.

El control parental y la conexión Wi-Fi son simulaciones internas de la web. El PIN local demuestra el recorrido adulto. Para protección real del dispositivo y autenticación de producción se requiere una implementación adicional.
