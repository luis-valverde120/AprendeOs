'use strict';
const $=s=>document.querySelector(s);
const paths={
book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/>',
grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
flask:'<path d="M9 3h6m-5 0v7L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 16h10"/>',
globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
note:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
star:'<path d="m12 3 2.7 5.3 5.8.8-4.2 4.2 1 5.8-5.3-2.8-5.3 2.8 1-5.8L3 9.1l6.3-.8z"/>',
settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
shield:'<path d="m12 3 8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
back:'<path d="m15 5-7 7 7 7"/>',home:'<circle cx="12" cy="12" r="7"/>',recent:'<rect x="6" y="6" width="12" height="12" rx="1"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
wifi:'<path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4 4 0 0 1 6 0m-3 3h.01"/>',
battery:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M22 10v4M6 10h9v4H6z"/>',
up:'<path d="m5 15 7-7 7 7"/>',check:'<path d="m5 12 5 5L19 7"/>',moon:'<path d="M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>',
time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2"/>',
user:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.book)+'</svg>'}
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const defaults={pin:'',limit:30,used:0,note:'',done:[],quizScores:{},focus:false,wifi:true,brightness:100,reading:0};
let data;
try{data={...defaults,...JSON.parse(localStorage.getItem('aprendeos-v1')||'{}')}}catch{data={...defaults}}
if(!Array.isArray(data.done))data.done=[];
if(!data.quizScores||typeof data.quizScores!=='object')data.quizScores={};
function persist(){try{localStorage.setItem('aprendeos-v1',JSON.stringify(data))}catch{}}
let current='lock',history=[],recents=[],quizIndex=0,quizCorrect=0,quizAnswered=false,quizFeedback='',heat=false,heatTimer,robotPos=0,robotCommands=[],robotRunning=false,robotRun=0,circuit=false,bookPage=0,largeText=false,adultUntil=0,lastTick=Date.now(),blockedTarget='red social',toastTimer,bootTimer;
const apps=[
['library','Enciclopedia','book','#c1e7d7','#245b42'],
['subjects','Materias','grid','#dee4ff','#43558b'],
['atlas','Atlas','globe','#d5e8f5','#386581'],
['lab','Laboratorio','flask','#ffe4ae','#886425'],
['quiz','Retos','star','#e8d9fa','#714694'],
['notes','Cuaderno','note','#f8dacc','#93563c'],
['books','Libros','book','#ffe4ae','#7f6029'],
['settings','Ajustes','settings','#c1e7d7','#245b42']
];
function appIcon(id){const a=apps.find(x=>x[0]===id);return '<button class="app-icon" data-go="'+a[0]+'"><span class="icon-box" style="--tint:'+a[3]+';--color:'+a[4]+'">'+icon(a[2])+'</span><span>'+a[1]+'</span></button>'}
function btn(label,action,secondary=false){return '<button class="'+(secondary?'secondary':'primary')+'" data-action="'+action+'">'+label+'</button>'}
function goBtn(label,to,secondary=false){return '<button class="'+(secondary?'secondary':'primary')+'" data-go="'+to+'">'+label+'</button>'}
function row(title,description,ic,to){return '<button class="list-row" data-go="'+to+'"><span class="icon-box">'+icon(ic)+'</span><span><strong>'+title+'</strong><small>'+description+'</small></span></button>'}
function appHeader(title){return '<div class="appbar"><button data-action="back" aria-label="Atrás">'+icon('back')+'</button><strong>'+title+'</strong></div>'}
function page(title,body){return '<article class="app-page">'+appHeader(title)+body+'</article>'}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2500)}
function complete(id){if(!data.done.includes(id)){data.done.push(id);persist()}}
function time(){return new Date().toLocaleTimeString('es-EC',{hour:'2-digit',minute:'2-digit',hour12:false})}
function date(){return new Date().toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long'})}
function isLimited(route){return data.used>=data.limit*60&&!['lock','settings','family','limit','blocked','shade'].includes(route)}
function open(route,add=true){
 if(isLimited(route)){route='limit'}
 if(add&&route!==current)history.push(current);
 current=route;
 const app=route.startsWith('article:')?'library':route.startsWith('subject:')?'subjects':route;
 if(apps.some(a=>a[0]===app)){recents=[app,...recents.filter(x=>x!==app)].slice(0,6)}
 render();
 $('#screen').scrollTop=0;
 $('#screen').classList.remove('open-animation');void $('#screen').offsetWidth;$('#screen').classList.add('open-animation');
}
function back(){if($('#modal').innerHTML){$('#modal').innerHTML='';return}open(history.pop()||'home',false)}
function resetQuiz(){quizIndex=0;quizCorrect=0;quizAnswered=false;quizFeedback=''}
const topics={
nuclear:{title:'Energía nuclear',category:'FÍSICA · ENERGÍA',text:['En una central nuclear, la fisión libera calor. Ese calor se utiliza para calentar agua y producir vapor.','El vapor mueve una turbina, que está conectada a un generador. Así se transforma parte de la energía del proceso en electricidad.'],key:'El vapor mueve la turbina.',related:'water'},
water:{title:'El ciclo del agua',category:'NATURALEZA',text:['El agua circula entre la superficie de la Tierra y la atmósfera. El calor del Sol favorece la evaporación del agua.','Al enfriarse, el vapor puede condensarse y formar pequeñas gotas en las nubes. La precipitación devuelve agua a la superficie en forma de lluvia, nieve o granizo.'],key:'Evaporación, condensación y precipitación son partes del ciclo.',related:'nuclear'},
history:{title:'La imprenta y las ideas',category:'HISTORIA',text:['Durante mucho tiempo, muchos libros se copiaban a mano. La impresión con tipos móviles permitió reproducir textos con mayor rapidez.','En Europa, Gutenberg desarrolló un sistema de impresión con tipos metálicos móviles en el siglo XV. La circulación de libros contribuyó a difundir ideas.'],key:'Una invención puede cambiar cómo se comparte el conocimiento.',related:'water'},
physics:{title:'Fuerza y movimiento',category:'FÍSICA',text:['Una fuerza puede cambiar el movimiento de un objeto. Un empujón puede poner en marcha un carrito o cambiar su dirección.','Los objetos también pueden frenarse por fuerzas como el rozamiento. Observa qué pasa al mover un juguete sobre distintas superficies.'],key:'La fuerza puede cambiar la velocidad o dirección de un objeto.',related:'nuclear'}
};
const questions=[
{q:'¿Qué mueve la turbina en el ejemplo de energía nuclear?',options:['El agua fría','El vapor','La luz del Sol directamente'],answer:1,hint:'El calor convierte parte del agua en vapor.',article:'nuclear'},
{q:'¿Cómo se llama el paso de agua líquida a vapor?',options:['Condensación','Evaporación','Precipitación'],answer:1,hint:'Piensa en el agua que cambia de líquido a gas.',article:'water'},
{q:'¿Qué ocurre al abrir el interruptor de un circuito sencillo?',options:['Se interrumpe la corriente','Aparece otra pila','La lámpara siempre brilla más'],answer:0,hint:'La corriente necesita un camino cerrado.',article:'nuclear'}
];
function article(id){const t=topics[id]||topics.nuclear;return page('Enciclopedia','<p class="overline">'+t.category+'</p><h1>'+t.title+'</h1><div class="article-art"><div class="step-art">'+icon('book')+'Explora</div><div class="step-art">'+icon('flask')+'Comprende</div><div class="step-art">'+icon('star')+'Practica</div></div>'+t.text.map(x=>'<p>'+x+'</p>').join('')+'<div class="notice"><strong>Idea clave</strong><br>'+t.key+'</div>'+btn('Marcar como leído','read:'+id)+goBtn('Resolver un reto','quiz')+row('Sigue explorando',topics[t.related].title,'book','article:'+t.related))}
const bookPages=[
['El mapa de las preguntas','Al salir de la escuela, Ana encontró un mapa sin nombres. Solo tenía un río, una montaña y una estrella dibujada junto a su casa. En una esquina había una frase: «Toda aventura empieza con una pregunta».','Ana podía correr hacia la estrella. Sin embargo, el río le llamó la atención. ¿Por qué daba una vuelta tan grande? Sacó un cuaderno y dibujó el camino del agua.'],
['Un descubrimiento pequeño','Al caminar junto al río, Ana encontró una roca enorme. El agua se dividía para rodearla y volvía a unirse más adelante. El mapa le había mostrado el camino, pero observar le ayudó a entenderlo.','Esa tarde no encontró un cofre. Llegó a casa con algo que quería compartir: una pregunta nueva y una explicación que había descubierto con sus propios ojos.']
];
function render(){
 const dark=['lock','home','shade','recent'].includes(current);
 $('.device').classList.toggle('wall',['lock','home','recent'].includes(current));
 $('#status').className=dark?'dark':'';
 $('#status').innerHTML='<span>'+time()+'</span><span class="status-right">'+icon('wifi')+icon('battery')+'</span>';
 $('#status').setAttribute('aria-label','Abrir ajustes rápidos');
 $('#navigation').className=dark?'dark':'';
 $('#navigation').innerHTML=current==='lock'?'':'<button data-action="back" aria-label="Atrás">'+icon('back')+'</button><button data-go="home" aria-label="Inicio">'+icon('home')+'</button><button data-go="recent" aria-label="Aplicaciones recientes">'+icon('recent')+'</button>';
 let html='';
 if(current==='lock')html='<section class="lock">'+icon('lock')+'<div class="clock">'+time()+'</div><div class="date">'+date()+'</div><div class="protection">'+icon('shield')+'<div><strong>Control parental activo</strong><p>Perfil Estudiante protegido desde el arranque.</p></div></div>'+btn('Desbloquear','unlock')+'<small>Toca para abrir el escritorio</small></section>';
 else if(current==='home')html='<section class="home"><div class="home-date">'+date()+'</div><div class="home-clock">'+time()+'</div><button class="pill" data-go="settings">'+icon('shield')+'Perfil Estudiante</button><button class="widget" data-go="article:nuclear"><small>APRENDE HOY</small><strong>¿Qué mueve una turbina?</strong><p>Abre el artículo de Energía nuclear.</p></button><div class="home-apps">'+['subjects','atlas','lab','quiz'].map(appIcon).join('')+'</div><button class="drawer-open" data-go="drawer">'+icon('up')+'Todas las apps</button><div class="dock">'+['library','books','notes','settings'].map(appIcon).join('')+'</div></section>';
 else if(current==='drawer')html=page('Todas las apps','<p class="muted">Tus herramientas para explorar.</p><input id="appSearch" class="search" placeholder="Buscar una aplicación" aria-label="Buscar una aplicación"><div id="appResults" class="grid-apps">'+apps.map(a=>appIcon(a[0])).join('')+'</div>'+row('Protección del perfil','Control parental activo','shield','settings'));
 else if(current==='library')html=page('Enciclopedia','<p class="overline">BIBLIOTECA EDUCATIVA</p><h1>Descubre una idea nueva</h1><input id="topicSearch" class="search" placeholder="Buscar un tema" aria-label="Buscar un tema"><div id="topicResults">'+Object.entries(topics).map(([id,t])=>row(t.title,t.category,'book','article:'+id)).join('')+'</div>'+goBtn('Explorar por materias','subjects',true));
 else if(current.startsWith('article:'))html=article(current.split(':')[1]);
 else if(current==='subjects')html=page('Materias','<h1>¿Qué quieres aprender?</h1>'+row('Historia','Inventos que transformaron el mundo','book','article:history')+row('Física','Fuerzas, movimiento y energía','flask','article:physics')+row('Electrónica','Arma un circuito sencillo','settings','subject:electronics')+row('Programación','Dale instrucciones a un robot','grid','subject:programming')+row('Libros','Una aventura en cada lectura','book','books'));
 else if(current==='subject:electronics')html=page('Electrónica','<p class="overline">CIRCUITOS</p><h1>Enciende una luz</h1><p>La corriente necesita un camino cerrado entre la pila y la lámpara. Cambia el interruptor y observa.</p><div class="circuit"><span>'+icon('battery')+'</span><span style="font-size:30px">'+(circuit?'━━━━':'━╱ ━')+'</span><span class="bulb '+(circuit?'on':'')+'">💡</span></div>'+btn(circuit?'Abrir interruptor':'Cerrar interruptor','circuit')+'<div class="notice" aria-live="polite">'+(circuit?'Circuito cerrado. La lámpara está encendida.':'Circuito abierto. La lámpara está apagada.')+'</div><p class="muted">Experimento virtual con una pila de baja tensión.</p>'+goBtn('Practicar con un reto','quiz',true));
 else if(current==='subject:programming')html=page('Programación','<p class="overline">INSTRUCCIONES Y SECUENCIAS</p><h1>Guía al robot</h1><p>Lleva el robot desde la primera casilla hasta la estrella. Añade pasos y ejecuta la secuencia.</p><div class="robot">'+Array.from({length:12},(_,i)=>'<div class="'+(i===robotPos?'here':'')+'">'+(i===robotPos?'🤖':i===11?'⭐':'·')+'</div>').join('')+'</div><div class="book-controls" style="margin-top:15px">'+btn('Derecha','robot:right')+btn('Abajo','robot:down')+'</div><div class="codeblock">'+(robotCommands.map((x,i)=>(i+1)+'. '+(x==='right'?'avanzarDerecha()':'avanzarAbajo()')).join('\n')||'Tu programa aparece aquí')+'</div>'+btn(robotRunning?'Ejecutando…':'Ejecutar programa','robot:run')+btn('Reiniciar programa','robot:clear',true));
 else if(current==='lab')html=page('Laboratorio','<p class="overline">CAMBIOS DE ESTADO</p><h1>Del agua al vapor</h1><p>Calienta el agua en esta simulación y observa el cambio.</p><div class="lab-scene '+(heat?'heating':'')+'"><div class="steam">♨</div><div class="beaker"><div class="water"></div><div class="bubbles"></div></div></div><div class="notice" style="margin-top:15px" aria-live="polite">'+(heat?'El agua recibe calor. Parte del líquido se transforma en vapor.':'El recipiente contiene agua líquida. Toca Calentar para experimentar.')+'</div>'+btn(heat?'Repetir experimento':'Calentar agua',heat?'cool':'heat')+goBtn('Leer sobre el ciclo del agua','article:water',true));
 else if(current==='quiz'){
 const q=questions[quizIndex];
 html=page('Retos','<p class="overline">CIENCIAS · '+(quizIndex+1)+' DE '+questions.length+'</p><div class="progress"><span style="width:'+(quizIndex/questions.length*100)+'%"></span></div><h1>'+q.q+'</h1>'+q.options.map((o,i)=>'<button class="quiz-option" data-action="answer:'+i+'" '+(quizAnswered?'disabled':'')+'>'+String.fromCharCode(65+i)+' · '+o+'</button>').join('')+(quizFeedback?'<div class="feedback '+(quizAnswered?'success':'')+'" role="status">'+quizFeedback+'</div>':'')+(quizAnswered?btn(quizIndex===questions.length-1?'Ver resultado':'Siguiente pregunta','next'):goBtn('Consultar artículo','article:'+q.article,true)));
 }
 else if(current==='result')html=page('Resultado','<div class="big-icon"><span class="icon-box">'+icon('check')+'</span></div><p class="overline">ACTIVIDAD COMPLETADA</p><h1>¡Hoy aprendí algo nuevo!</h1><p>Completaste las '+questions.length+' preguntas. Acertaste '+quizCorrect+' en el primer intento. Las pistas te ayudaron a seguir aprendiendo.</p><div class="notice">Tu actividad quedó guardada en este navegador.</div>'+btn('Volver a practicar','quizreset')+goBtn('Seguir explorando','library',true));
 else if(current==='books'){const b=bookPages[bookPage];html=page('Libros','<p class="overline">RELATO ORIGINAL · '+(bookPage+1)+' DE '+bookPages.length+'</p><h1>'+b[0]+'</h1><div class="book-controls"><button data-action="textsize" aria-label="Cambiar tamaño de lectura">A'+(largeText?'−':'+')+'</button><button data-action="bookmark">Guardar lectura</button></div><div class="booktext '+(largeText?'large':'')+'"><p>'+b[1]+'</p><p>'+b[2]+'</p></div>'+(bookPage<bookPages.length-1?btn('Continuar lectura','booknext'):btn('Terminar lectura','bookdone'))+(bookPage>0?btn('Página anterior','bookprev',true):''))}
 else if(current==='notes')html=page('Cuaderno','<h1>Mis descubrimientos</h1><p class="muted">Escribe lo que aprendiste hoy. Tu nota se guarda automáticamente en este navegador.</p><label for="note">Mi apunte</label><textarea id="note" placeholder="Hoy descubrí que…">'+esc(data.note)+'</textarea><p id="noteStatus" class="muted" style="font-size:13px">Guardado local</p>'+goBtn('Buscar otra idea','library',true));
 else if(current==='atlas')html=page('Atlas','<p class="overline">EXPLORA NUESTRO PLANETA</p><h1>La Tierra</h1><div class="article-art" style="height:160px;font-size:100px">🌍</div><div class="tabs">'+['América','Europa','África','Asia','Oceanía','Antártida'].map((s,i)=>'<button data-action="continent:'+i+'">'+s+'</button>').join('')+'</div><div id="continent" class="card"><h2>Elige un continente</h2><p>Conoce un dato sobre su geografía.</p></div>'+row('El agua del planeta','Explora el ciclo del agua','book','article:water'));
 else if(current==='settings')html=page('Ajustes','<h1>Ajustes del sistema</h1><div class="profile-chip"><span class="icon-box">'+icon('user')+'</span><div><strong>Perfil Estudiante</strong><br><small>AprendeOS · Edición educativa</small></div></div>'+row('Control familiar','Protección activa · Requiere PIN de adulto','shield','family')+row('Ajustes rápidos','Conexión, concentración y brillo','settings','shade')+row('Mi aprendizaje',data.done.length+' actividades completadas','star','progress')+row('Aplicaciones preinstaladas','Herramientas para aprender','grid','drawer')+btn('Probar enlace a red social','social',true)+btn('Probar sitio no aprobado','website',true)+'<p class="system-info">AprendeOS 1.0 · Simulación web<br>Las restricciones se aplican dentro de la simulación.</p>');
 else if(current==='family'){if(Date.now()>adultUntil){html=page('Control familiar','<h1>Acceso de adulto</h1><p>Gestiona el tiempo disponible en el perfil Estudiante.</p>'+btn(data.pin?'Introducir PIN':'Crear PIN de demostración','adult')+'<div class="notice">El PIN se guarda en este navegador. Este acceso es una demostración del control familiar.</div>')}else html=page('Control familiar','<p class="overline">ACCESO DE ADULTO</p><h1>Tiempo para aprender</h1><label for="minutes">Límite por sesión</label><select id="minutes">'+[5,10,20,30,45,60].map(n=>'<option value="'+n+'" '+(data.limit===n?'selected':'')+'>'+n+' minutos</option>').join('')+'</select>'+btn('Aplicar límite','applylimit')+'<div class="card"><strong>Límite actual · '+data.limit+' minutos</strong><p>Tiempo utilizado · '+Math.floor(data.used/60)+' min '+Math.floor(data.used%60)+' s</p></div><div class="notice">'+icon('shield')+' Redes sociales y sitios no aprobados restringidos en la simulación.</div>'+btn('Iniciar una nueva sesión de estudio','newsession',true)+btn('Cerrar acceso de adulto','adultclose',true))}
 else if(current==='blocked')html=page('Protección del perfil','<div class="big-icon"><span class="icon-box" style="--tint:#f4d8c9;--color:#8f5038">'+icon('lock')+'</span></div><span class="tag">ACCESO RESTRINGIDO</span><h1>Este enlace está bloqueado</h1><p>El perfil Estudiante restringe '+esc(blockedTarget)+'. Puedes continuar con las aplicaciones educativas de AprendeOS.</p><div class="notice blocked">El enlace de prueba permanece dentro de esta simulación.</div>'+goBtn('Explorar la Enciclopedia','library')+goBtn('Volver al escritorio','home',true));
 else if(current==='limit')html=page('Tiempo de uso','<div class="big-icon"><span class="icon-box">'+icon('time')+'</span></div><h1>Terminó tu sesión</h1><p>Has alcanzado el límite de '+data.limit+' minutos. Es momento de hacer una pausa.</p>'+goBtn('Pedir ayuda a un adulto','family')+goBtn('Bloquear el celular','lock',true));
 else if(current==='progress')html=page('Mi aprendizaje','<h1>Un descubrimiento a la vez</h1><p>Completaste '+data.done.length+' actividades en este navegador.</p>'+(data.done.length?data.done.map(x=>'<div class="card">'+icon('check')+' '+esc(activityLabel(x))+'</div>').join(''):'<div class="notice">Lee un artículo o completa un reto para comenzar.</div>')+goBtn('Explorar contenidos','library'));
 else if(current==='recent')html='<div style="padding:22px;color:white"><p class="overline" style="color:#bee0c8">MULTITAREA</p><h1>Apps recientes</h1></div><div class="recent-cards">'+(recents.length?recents.map(id=>{const a=apps.find(x=>x[0]===id);return '<button class="recent-card" data-go="'+id+'"><span class="icon-box" style="--tint:'+a[3]+'">'+icon(a[2])+'</span><h3>'+a[1]+'</h3><div class="preview">Continuar explorando<br>•••<br>Tu espacio para aprender</div></button>'}).join(''):'<p style="color:white">Las apps que abras aparecerán aquí.</p>')+'</div>';
 else if(current==='shade')html='<section class="shade"><div class="toolbar"><small>'+date()+'</small><button data-go="settings" aria-label="Ajustes del sistema">'+icon('settings')+'</button></div><h1>'+time()+'</h1><div class="quick-grid"><button class="quick '+(data.wifi?'on':'')+'" data-action="wifi">'+icon('wifi')+'<span>Wi-Fi · '+(data.wifi?'Activado':'Desactivado')+'</span></button><button class="quick '+(data.focus?'on':'')+'" data-action="focus">'+icon('moon')+'<span>Concentración · '+(data.focus?'Activa':'Inactiva')+'</span></button><button class="quick on" data-go="family">'+icon('shield')+'<span>Protección activa</span></button><button class="quick" data-go="lock">'+icon('lock')+'<span>Bloquear pantalla</span></button></div><label for="brightness">Brillo de la pantalla</label><input id="brightness" type="range" min="45" max="100" value="'+data.brightness+'" class="range"><p class="overline" style="color:#b6d8c5;margin-top:25px">NOTIFICACIONES</p><div class="card"><strong>Perfil Estudiante protegido</strong><p>Apps educativas disponibles. Redes sociales y enlaces no aprobados restringidos.</p></div>'+goBtn('Cerrar panel','home',true)+'</section>';
 else html=page('AprendeOS',goBtn('Volver al inicio','home'));
 $('#screen').innerHTML=html;
 $('#screen').style.filter='brightness('+(data.brightness/100)+')';
 bindInputs();
}
function activityLabel(id){if(id.startsWith('read:'))return 'Lectura · '+(topics[id.split(':')[1]]?.title||'Artículo');return ({lab:'Experimento del agua',circuit:'Circuito cerrado',robot:'Programa del robot',book:'El mapa de las preguntas',quiz:'Reto de Ciencias'})[id]||id}
function bindInputs(){
 $('#appSearch')?.addEventListener('input',e=>{const matches=apps.filter(a=>a[1].toLowerCase().includes(e.target.value.toLowerCase()));$('#appResults').innerHTML=matches.length?matches.map(a=>appIcon(a[0])).join(''):'<p class="empty">No encontramos esa app.</p>'});
 $('#topicSearch')?.addEventListener('input',e=>{const matches=Object.entries(topics).filter(([,t])=>(t.title+' '+t.category).toLowerCase().includes(e.target.value.toLowerCase()));$('#topicResults').innerHTML=matches.length?matches.map(([id,t])=>row(t.title,t.category,'book','article:'+id)).join(''):'<p class="empty">Prueba con agua, energía, historia o fuerza.</p>'});
 $('#note')?.addEventListener('input',e=>{data.note=e.target.value;persist();$('#noteStatus').textContent='Nota guardada'});
 $('#brightness')?.addEventListener('input',e=>{data.brightness=Number(e.target.value);$('#screen').style.filter='brightness('+(data.brightness/100)+')';persist()});
}
function adult(){
 const setup=!data.pin;
 $('#modal').innerHTML='<form class="dialog" id="pinForm"><h2>'+ (setup?'Crear PIN de adulto':'Acceso de adulto')+'</h2><p>'+(setup?'Elige cuatro dígitos para esta demostración. Recuerda tu PIN para ajustar el tiempo de uso.':'Introduce tu PIN de demostración.')+'</p><label for="pin">PIN de cuatro dígitos</label><input id="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" minlength="4" maxlength="4" required autocomplete="off">'+(setup?'<label for="pinConfirm">Repetir PIN</label><input id="pinConfirm" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off">':'')+'<p class="error" id="pinError" role="alert"></p><button type="submit" class="primary">'+(setup?'Guardar PIN y entrar':'Entrar')+'</button><button type="button" class="secondary" data-action="modalclose">Cancelar</button></form>';
 $('#pinForm').addEventListener('submit',e=>{e.preventDefault();const value=$('#pin').value;if(!/^\d{4}$/.test(value)){$('#pinError').textContent='Usa cuatro dígitos.';return}if(setup&&value!==$('#pinConfirm').value){$('#pinError').textContent='Los dos PIN deben coincidir.';return}if(!setup&&value!==data.pin){$('#pinError').textContent='PIN incorrecto. Intenta otra vez.';return}if(setup){data.pin=value;persist()}adultUntil=Date.now()+180000;$('#modal').innerHTML='';open('family',false)});
 $('#pin').focus();
}
async function runRobot(){
 if(robotRunning)return;
 if(!robotCommands.length){toast('Añade instrucciones antes de ejecutar.');return}
 robotRunning=true;robotPos=0;const run=++robotRun;const sequence=[...robotCommands];render();
 for(const command of sequence){await new Promise(r=>setTimeout(r,500));if(run!==robotRun)return;
 const next=command==='right'?robotPos+1:robotPos+4;
 if((command==='right'&&robotPos%4===3)||next>11){robotRunning=false;toast('El robot llegó al borde. Revisa la secuencia.');if(current==='subject:programming')render();return}
 robotPos=next;if(current==='subject:programming')render();
 }
 robotRunning=false;if(robotPos===11){complete('robot');toast('¡Llegaste a la estrella!')}else toast('Prueba otra secuencia para llegar a la estrella.');
 if(current==='subject:programming')render();
}
function act(action){
 if(action==='back'){back();return}
 if(action==='unlock'){lastTick=Date.now();open('home');return}
 if(action==='modalclose'){$('#modal').innerHTML='';return}
 if(action==='adult'){adult();return}
 if(action==='adultclose'){adultUntil=0;open('settings');return}
 if(action==='applylimit'){if(Date.now()>adultUntil){adult();return}data.limit=Number($('#minutes').value);persist();toast('Límite aplicado · '+data.limit+' minutos');render();return}
 if(action==='newsession'){if(Date.now()>adultUntil){adult();return}data.used=0;lastTick=Date.now();persist();toast('Nueva sesión de estudio iniciada');open('home');return}
 if(action==='social'||action==='website'){blockedTarget=action==='social'?'el acceso a redes sociales':'los sitios no aprobados';open('blocked');return}
 if(action==='heat'){heat=true;complete('lab');render();return}
 if(action==='cool'){heat=false;render();return}
 if(action==='circuit'){circuit=!circuit;if(circuit)complete('circuit');render();return}
 if(action.startsWith('read:')){complete(action);toast('Lectura guardada en Mi aprendizaje');return}
 if(action.startsWith('answer:')){
 if(quizAnswered)return;const selected=Number(action.split(':')[1]),q=questions[quizIndex];
 if(selected===q.answer){if(!quizFeedback)quizCorrect++;quizAnswered=true;quizFeedback='¡Correcto! '+q.hint}else quizFeedback='Vuelve a intentarlo. Pista: '+q.hint;render();return
 }
 if(action==='next'){if(!quizAnswered)return;if(quizIndex<questions.length-1){quizIndex++;quizAnswered=false;quizFeedback='';render()}else{complete('quiz');data.quizScores.latest=quizCorrect;persist();open('result')}return}
 if(action==='quizreset'){resetQuiz();open('quiz');return}
 if(action==='textsize'){largeText=!largeText;render();return}
 if(action==='bookmark'){data.reading=bookPage;persist();toast('Página guardada');return}
 if(action==='booknext'){bookPage=Math.min(bookPages.length-1,bookPage+1);render();$('#screen').scrollTop=0;return}
 if(action==='bookprev'){bookPage=Math.max(0,bookPage-1);render();$('#screen').scrollTop=0;return}
 if(action==='bookdone'){complete('book');toast('¡Lectura completada!');open('progress');return}
 if(action==='robot:right'||action==='robot:down'){if(robotRunning)return;if(robotCommands.length>=12){toast('Prueba tu programa antes de añadir más pasos.');return}robotCommands.push(action.split(':')[1]);render();return}
 if(action==='robot:clear'){robotRun++;robotRunning=false;robotCommands=[];robotPos=0;render();return}
 if(action==='robot:run'){runRobot();return}
 if(action.startsWith('continent:')){
 const content=[['América','Se extiende del Ártico al extremo sur de Sudamérica. Incluye la cordillera de los Andes.'],['Europa','Su relieve incluye grandes llanuras y cordilleras como los Alpes.'],['África','Contiene el desierto del Sahara y regiones de selva, sabana y montaña.'],['Asia','Es el continente de mayor superficie. Allí se encuentra la cordillera del Himalaya.'],['Oceanía','Incluye Australia, Nueva Zelanda y muchas islas del océano Pacífico.'],['Antártida','Es un continente cubierto mayormente por hielo que rodea el polo sur.']][Number(action.split(':')[1])];
 $('#continent').innerHTML='<h2>'+content[0]+'</h2><p>'+content[1]+'</p>';complete('atlas');return
 }
 if(action==='focus'||action==='wifi'){const field=action;data[field]=!data[field];persist();render();toast(action==='wifi'?'Estado Wi-Fi simulado actualizado':(data.focus?'Concentración activada':'Concentración desactivada'));return}
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-go],[data-action]');if(!target)return;
 if(target.disabled)return;
 if(target.dataset.go){if(target.dataset.go==='books')bookPage=Math.max(0,Math.min(bookPages.length-1,data.reading||0));if(target.dataset.go==='quiz'&&current==='result')resetQuiz();open(target.dataset.go)}else act(target.dataset.action);
});
$('#status').addEventListener('click',()=>open('shade'));
$('#power').addEventListener('click',()=>{adultUntil=0;open('lock')});
$('#restart').addEventListener('click',()=>startBoot());
let touchY=0,touchX=0;
$('#phone').addEventListener('touchstart',e=>{touchY=e.changedTouches[0].clientY;touchX=e.changedTouches[0].clientX},{passive:true});
$('#phone').addEventListener('touchend',e=>{const y=e.changedTouches[0].clientY,dx=Math.abs(e.changedTouches[0].clientX-touchX),dy=y-touchY;const local=touchY-$('#phone').getBoundingClientRect().top;if(dx>70)return;if(local<80&&dy>75)open('shade');else if(current==='lock'&&dy< -70)act('unlock');else if(current==='home'&&dy< -80)open('drawer')},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')back()});
function startBoot(){
 clearTimeout(bootTimer);robotRun++;robotRunning=false;adultUntil=0;$('#modal').innerHTML='';history=[];current='lock';render();
 $('#boot').classList.add('active');$('#boot').innerHTML='<div class="bootmark">aprende<span>OS</span></div><div class="bootring"></div><div class="bootfoot">Preparando tu espacio de aprendizaje<br>Basado en Android · Simulación</div>';
 bootTimer=setTimeout(()=>{$('#boot').classList.remove('active');lastTick=Date.now()},2600);
}
setInterval(()=>{
 const now=Date.now(),delta=Math.min(5,(now-lastTick)/1000);lastTick=now;
 if(!document.hidden&&!$('#boot').classList.contains('active')&&!['lock','family','settings','limit'].includes(current)){
 data.used+=delta;
 if(data.used>=data.limit*60&&isLimited(current)){persist();open('limit',false)}
 }
 if(current==='family'&&adultUntil&&now>adultUntil){adultUntil=0;render();toast('Acceso de adulto cerrado')}
 if(Math.floor(data.used)%10===0)persist();
 const clock=$('#status>span');if(clock)clock.textContent=time();
},1000);
document.addEventListener('visibilitychange',()=>{lastTick=Date.now();persist()});
window.addEventListener('pagehide',persist);
startBoot();

