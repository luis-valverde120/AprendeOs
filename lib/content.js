export const apps = [
  { id: 'library', name: 'Enciclopedia', icon: 'book', color: 'mint', detail: 'Sigue tu curiosidad' },
  { id: 'subjects', name: 'Materias', icon: 'grid', color: 'lavender', detail: 'Un tema, muchas ideas' },
  { id: 'atlas', name: 'Atlas', icon: 'globe', color: 'blue', detail: 'Recorre nuestro planeta' },
  { id: 'lab', name: 'Laboratorio', icon: 'flask', color: 'yellow', detail: 'Experimenta y observa' },
  { id: 'quiz', name: 'Retos', icon: 'star', color: 'pink', detail: 'Pon a prueba tus ideas' },
  { id: 'notes', name: 'Cuaderno', icon: 'note', color: 'peach', detail: 'Guarda descubrimientos' },
  { id: 'books', name: 'Libros', icon: 'library', color: 'yellow', detail: 'Imagina otros mundos' },
  { id: 'settings', name: 'Ajustes', icon: 'settings', color: 'mint', detail: 'Tu perfil y tu tiempo' },
];

export const articles = {
  nuclear: { title: 'Del calor a la electricidad', label: 'Física · Energía nuclear', icon: 'atom', color: 'mint', minutes: 2,
    paragraphs: ['En una central nuclear, la fisión de núcleos atómicos libera energía en forma de calor. Este calor se utiliza para producir vapor de agua.', 'El vapor mueve una turbina conectada a un generador. Así se transforma parte de la energía del proceso en electricidad. Después, el vapor se enfría y el agua puede volver al circuito.'],
    key: 'El vapor mueve la turbina. El generador convierte movimiento en electricidad.', related: 'water' },
  water: { title: 'El viaje de una gota', label: 'Naturaleza · El ciclo del agua', icon: 'drop', color: 'blue', minutes: 2,
    paragraphs: ['El agua circula entre la superficie de la Tierra y la atmósfera. El calor del Sol favorece la evaporación: parte del agua líquida se transforma en vapor.', 'Cuando el vapor se enfría, se condensa en pequeñas gotas que forman nubes. La precipitación devuelve el agua a la superficie en forma de lluvia, nieve o granizo.'],
    key: 'Evaporación, condensación y precipitación son partes del ciclo del agua.', related: 'nuclear' },
  history: { title: 'Una invención que difundió ideas', label: 'Historia · La imprenta', icon: 'book', color: 'yellow', minutes: 2,
    paragraphs: ['Durante siglos, muchos libros se copiaban a mano. La impresión con tipos móviles hizo posible reproducir textos de manera más rápida.', 'En Europa, Johannes Gutenberg desarrolló un sistema de tipos metálicos móviles en el siglo XV. La circulación de libros contribuyó a que más personas pudieran conocer y discutir ideas.'],
    key: 'Las herramientas que usamos para compartir información pueden transformar una sociedad.', related: 'physics' },
  physics: { title: 'Todo empieza con un empujón', label: 'Física · Fuerza y movimiento', icon: 'orbit', color: 'lavender', minutes: 2,
    paragraphs: ['Una fuerza puede cambiar la velocidad o la dirección de un objeto. Al empujar un carrito, puedes ponerlo en movimiento. Un empujón lateral puede desviar una pelota.', 'El rozamiento también es una fuerza. Puede frenar un objeto al deslizarse sobre una superficie. Observa cómo cambia el movimiento de un juguete sobre una mesa y sobre una alfombra.'],
    key: 'Una fuerza puede acelerar, frenar o cambiar la dirección de un objeto.', related: 'nuclear' },
};

export const questions = [
  { title: '¿Qué mueve la turbina en una central nuclear?', answers: ['El agua fría', 'El vapor', 'La luz del Sol directamente'], correct: 1, hint: 'El calor transforma parte del agua en vapor.', article: 'nuclear' },
  { title: '¿Cómo se llama el paso de agua líquida a vapor?', answers: ['Condensación', 'Evaporación', 'Precipitación'], correct: 1, hint: 'Es el cambio que observas al calentar agua en el Laboratorio.', article: 'water' },
  { title: '¿Qué pasa al abrir el interruptor de un circuito?', answers: ['Se interrumpe la corriente', 'Aparece otra pila', 'La luz siempre brilla más'], correct: 0, hint: 'La corriente necesita un camino cerrado para circular.', article: 'nuclear' },
];

export const continents = [
  { name: 'América', emoji: '🌎', detail: 'Se extiende desde el Ártico hasta el extremo sur de Sudamérica. Aquí se encuentra la cordillera de los Andes.', fact: 'Los Andes recorren varios países de Sudamérica, incluido Ecuador.' },
  { name: 'Europa', emoji: '🌍', detail: 'Su relieve incluye grandes llanuras y cordilleras como los Alpes.', fact: 'Europa y Asia forman una masa continental continua llamada Eurasia.' },
  { name: 'África', emoji: '🌍', detail: 'Tiene regiones de selva, sabana, montaña y desierto. El Sahara ocupa gran parte del norte.', fact: 'La línea del ecuador atraviesa el continente africano.' },
  { name: 'Asia', emoji: '🌏', detail: 'Es el continente de mayor superficie. En él se encuentra la cordillera del Himalaya.', fact: 'El Everest se encuentra en el Himalaya.' },
  { name: 'Oceanía', emoji: '🌏', detail: 'Incluye Australia, Nueva Zelanda y muchas islas del Pacífico.', fact: 'En Australia viven animales como el canguro y el koala.' },
  { name: 'Antártida', emoji: '🧊', detail: 'Rodea el polo sur y está cubierta mayormente por hielo.', fact: 'Es el continente más frío del planeta.' },
];

export const bookPages = [
  ['El mapa de las preguntas', 'Al salir de la escuela, Ana encontró un mapa sin nombres. Solo tenía un río, una montaña y una estrella dibujada junto a su casa. En una esquina había una frase: «Toda aventura empieza con una pregunta».', 'Ana podía correr hacia la estrella. Sin embargo, el río le llamó la atención. ¿Por qué daba una vuelta tan grande? Sacó un cuaderno y dibujó el camino del agua.'],
  ['Un descubrimiento pequeño', 'Al caminar junto al río, Ana encontró una roca enorme. El agua se dividía para rodearla y volvía a unirse más adelante. El mapa le había mostrado el camino, pero observar le ayudó a entenderlo.', 'Esa tarde llegó a casa con una pregunta nueva y una explicación que había descubierto con sus propios ojos. Guardó el mapa entre las páginas de su cuaderno. La próxima aventura ya había empezado.'],
];

export function activityLabel(id) {
  if (id.startsWith('read:')) return articles[id.slice(5)]?.title || 'Lectura de Enciclopedia';
  return { lab: 'Del agua al vapor', circuit: 'Mi primer circuito', robot: 'Un programa para el robot', book: 'El mapa de las preguntas', quiz: 'Reto de Ciencias', atlas: 'Exploración del Atlas' }[id] || id;
}
