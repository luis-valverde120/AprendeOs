'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { apps } from '../lib/content';
import { formatDuration, isRestricted, LIMITS, loadSession, normalizeSession, STORAGE_KEY } from '../lib/session.mjs';
import { AppIcon, Button, Heading, Icon, Page, Row } from './ui';
import { ArticleApp, AtlasApp, BooksApp, CircuitApp, DrawerApp, LaboratoryApp, LibraryApp, ProgrammingApp, ProgressApp, QuizApp, SubjectsApp } from './learning-apps';

const titles = { library: 'Enciclopedia', subjects: 'Materias', atlas: 'Atlas', lab: 'Laboratorio', quiz: 'Retos', notes: 'Cuaderno', books: 'Libros', settings: 'Ajustes', family: 'Control familiar', electronics: 'Electrónica', programming: 'Programación', progress: 'Mi aprendizaje', drawer: 'Todas las apps', blocked: 'Protección del perfil', limit: 'Tiempo de uso' };
const formatTime = value => value.toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false });
const formatDate = value => value.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });

export default function AprendeOS() {
  const [session, setSession] = useState(() => normalizeSession());
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [booting, setBooting] = useState(true);
  const [bootKey, setBootKey] = useState(0);
  const [route, setRoute] = useState('lock');
  const [history, setHistory] = useState([]);
  const [recent, setRecent] = useState([]);
  const [now, setNow] = useState(null);
  const [message, setMessage] = useState('');
  const [pinOpen, setPinOpen] = useState(false);
  const [adultUntil, setAdultUntil] = useState(0);
  const [selectedLimit, setSelectedLimit] = useState(30);
  const [blockedTarget, setBlockedTarget] = useState('el acceso a redes sociales');
  const phone = useRef(null);
  const scrollArea = useRef(null);
  const touch = useRef(null);
  const reducedMotion = useReducedMotion();
  const adult = adultUntil > (now?.getTime() || Date.now());

  useEffect(() => {
    let saved = normalizeSession();
    try { saved = loadSession(window.localStorage); }
    catch { setStorageError(true); }
    setSession(saved); setSelectedLimit(saved.limit); setNow(new Date()); setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [session, ready]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => setBooting(false), reducedMotion ? 400 : 2700);
    return () => clearTimeout(timer);
  }, [ready, bootKey, reducedMotion]);

  const chargingTime = !booting && !['lock', 'family', 'settings', 'limit'].includes(route);
  useEffect(() => {
    let previous = Date.now();
    const timer = setInterval(() => {
      const time = Date.now();
      const seconds = Math.min(2, (time - previous) / 1000);
      previous = time; setNow(new Date(time));
      if (chargingTime && !document.hidden) setSession(value => ({ ...value, used: Math.min(value.limit * 60, value.used + seconds) }));
    }, 1000);
    const resetClock = () => { previous = Date.now(); };
    document.addEventListener('visibilitychange', resetClock);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', resetClock); };
  }, [chargingTime]);

  useEffect(() => {
    if (!booting && isRestricted(route, session)) { setRoute('limit'); setHistory([]); }
  }, [route, session, booting]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => { scrollArea.current?.scrollTo({ top: 0 }); }, [route]);

  const patch = useCallback(values => setSession(value => ({ ...value, ...values })), []);
  const complete = useCallback(id => setSession(value => value.done.includes(id) ? value : { ...value, done: [...value.done, id] }), []);
  const notify = useCallback(text => setMessage(text), []);

  function navigate(next, remember = true) {
    if (booting) return;
    const target = isRestricted(next, session) ? 'limit' : next;
    if (target === route) return;
    if (remember) setHistory(value => [...value.slice(-30), route]);
    setRoute(target);
    const app = target.startsWith('article:') ? 'library' : ['electronics', 'programming'].includes(target) ? 'subjects' : target;
    if (apps.some(item => item.id === app)) setRecent(value => [app, ...value.filter(id => id !== app)].slice(0, 6));
  }

  function back() {
    if (pinOpen) { setPinOpen(false); return; }
    const previous = history.at(-1) || 'home';
    setHistory(value => value.slice(0, -1));
    navigate(previous, false);
  }

  function lock() { setAdultUntil(0); setPinOpen(false); navigate('lock'); }
  function reboot() { setPinOpen(false); setAdultUntil(0); setRoute('lock'); setHistory([]); setBooting(true); setBootKey(value => value + 1); }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await phone.current.requestFullscreen();
    } catch { notify('Este navegador no permite pantalla completa.'); }
  }

  function onTouchStart(event) {
    const bounds = phone.current.getBoundingClientRect();
    touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY, top: bounds.top };
  }
  function onTouchEnd(event) {
    if (!touch.current || pinOpen || booting) return;
    const start = touch.current;
    touch.current = null;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 60) return;
    if (start.y - start.top < 70 && dy > 75) navigate('shade');
    else if (route === 'lock' && dy < -75) navigate('home');
    else if (route === 'home' && dy < -85) navigate('drawer');
  }

  const dark = ['lock', 'home', 'recent', 'shade'].includes(route);
  const wallpaper = ['lock', 'home', 'recent'].includes(route);
  const shared = { navigate, session, patch, complete, notify };
  let content;

  if (route === 'lock') content = <div className="lock-screen"><Icon name="lock" size={24} /><div className="lock-brand">APRENDEOS</div><div className="lock-clock">{now ? formatTime(now) : '09:41'}</div><p className="lock-date">{now ? formatDate(now) : 'Tu espacio para descubrir'}</p><div className="lock-bottom"><div className="protection-notice"><span className="icon-tile mint small"><Icon name="shield" /></span><div><strong>Control parental activo</strong><p>Un perfil pensado para aprender.</p></div></div><Button variant="lime" icon="lock" onClick={() => navigate('home')}>Desbloquear</Button><p className="gesture-help">Toca o desliza hacia arriba</p></div></div>;
  else if (route === 'home') content = <div className="home-screen"><div className="home-heading"><span className="home-date">{now ? formatDate(now) : 'Hoy es un buen día'}</span><div className="home-clock">{now ? formatTime(now) : '09:41'}</div><button className="profile-pill" onClick={() => navigate('settings')}><Icon name="shield" size={14} />Estudiante</button></div><motion.button className="discovery-widget" whileTap={{ scale: .97 }} onClick={() => navigate('article:nuclear')}><span className="widget-kicker">Una pregunta para hoy</span><strong>¿Cómo se enciende<br />una ciudad?</strong><div><span>Descubre la energía</span><Icon name="atom" size={30} /></div></motion.button><div className="home-app-grid">{['subjects', 'atlas', 'lab', 'quiz'].map(id => <AppIcon key={id} app={apps.find(app => app.id === id)} onClick={() => navigate(id)} />)}</div><button className="drawer-handle" onClick={() => navigate('drawer')}><span /><span>Todas las apps</span></button><div className="home-spacer" /><div className="home-dock">{['library', 'books', 'notes', 'settings'].map(id => <AppIcon key={id} compact app={apps.find(app => app.id === id)} onClick={() => navigate(id)} />)}</div></div>;
  else if (route === 'recent') content = <div className="recent-screen"><p className="eyebrow">Continúa donde estabas</p><h1>Apps recientes</h1><div className="recent-grid">{recent.length ? recent.map(id => { const app = apps.find(item => item.id === id); return <motion.button whileTap={{ scale: .96 }} className="recent-card" key={id} onClick={() => navigate(id)}><span className={`icon-tile small ${app.color}`}><Icon name={app.icon} /></span><h2>{app.name}</h2><div className={`recent-preview ${app.color}`}><Icon name={app.icon} size={46} /><p>{app.detail}</p><span /><span /><span /></div><small>Volver a la app</small></motion.button>; }) : <p>Las apps que abras aparecerán aquí.</p>}</div></div>;
  else if (route === 'shade') content = <div className="quick-screen"><div className="quick-header"><div><p>{now ? formatDate(now) : 'AprendeOS'}</p><strong>{now ? formatTime(now) : '09:41'}</strong></div><button className="icon-button" onClick={() => navigate('settings')} aria-label="Abrir ajustes"><Icon name="settings" /></button></div><div className="quick-grid"><button className={`quick-tile ${session.wifi ? 'on' : ''}`} onClick={() => { patch({ wifi: !session.wifi }); notify('Estado de conexión simulado actualizado'); }}><Icon name={session.wifi ? 'wifi' : 'offline'} /><strong>Wi-Fi</strong><small>{session.wifi ? 'Conectado' : 'Desactivado'}</small></button><button className={`quick-tile ${session.focus ? 'on' : ''}`} onClick={() => patch({ focus: !session.focus })}><Icon name="moon" /><strong>Concentración</strong><small>{session.focus ? 'Activa' : 'Inactiva'}</small></button><button className="quick-tile on" onClick={() => navigate('family')}><Icon name="shield" /><strong>Protección</strong><small>Siempre activa</small></button><button className="quick-tile" onClick={lock}><Icon name="lock" /><strong>Bloquear</strong><small>Pantalla</small></button></div><label className="brightness-control"><Icon name="sun" /><span className="sr-only">Brillo</span><input type="range" min="45" max="100" value={session.brightness} onChange={event => patch({ brightness: Number(event.target.value) })} /><span>{session.brightness}%</span></label><p className="eyebrow quick-label">Notificaciones</p><div className="quick-notice"><Icon name="shield" /><div><strong>Tu perfil está protegido</strong><p>Redes sociales y enlaces no aprobados restringidos.</p></div></div>{!session.focus && <div className="quick-notice learning-notice"><Icon name="book" /><div><strong>Una lectura te espera</strong><p>Descubre cómo viaja una gota de agua.</p><button onClick={() => navigate('article:water')}>Abrir lectura</button></div></div>}<Button variant="dark" onClick={() => navigate('home')}>Cerrar panel</Button></div>;
  else {
    let body;
    if (route.startsWith('article:')) body = <ArticleApp id={route.slice(8)} {...shared} />;
    else if (route === 'library') body = <LibraryApp {...shared} />;
    else if (route === 'subjects') body = <SubjectsApp {...shared} />;
    else if (route === 'drawer') body = <DrawerApp {...shared} />;
    else if (route === 'quiz') body = <QuizApp {...shared} />;
    else if (route === 'lab') body = <LaboratoryApp {...shared} />;
    else if (route === 'electronics') body = <CircuitApp {...shared} />;
    else if (route === 'programming') body = <ProgrammingApp {...shared} />;
    else if (route === 'books') body = <BooksApp {...shared} />;
    else if (route === 'atlas') body = <AtlasApp {...shared} />;
    else if (route === 'progress') body = <ProgressApp {...shared} />;
    else if (route === 'notes') body = <><Heading eyebrow="Cuaderno personal" title="¿Qué descubriste hoy?">Una idea que escribes es una idea que puedes volver a visitar.</Heading><label className="field-label" htmlFor="note">Mi apunte</label><textarea id="note" className="note-paper" value={session.note} onChange={event => patch({ note: event.target.value })} placeholder="Hoy aprendí que…" /><p className="save-status"><Icon name={storageError ? 'close' : 'check'} size={14} />{storageError ? 'El navegador no pudo guardar tu nota.' : 'Guardado automáticamente en este navegador'}</p><Button variant="soft" icon="book" onClick={() => navigate('library')}>Encontrar otra idea</Button></>;
    else if (route === 'settings') body = <><Heading title="Tu espacio, tus ajustes" /><div className="settings-profile"><span className="icon-tile mint"><Icon name="user" /></span><div><strong>Perfil Estudiante</strong><small>AprendeOS · Versión 2.0</small></div></div><Row icon="shield" title="Control familiar" detail="PIN de adulto y tiempo de uso" onClick={() => navigate('family')} /><Row icon="settings" color="lavender" title="Ajustes rápidos" detail="Concentración, conexión y brillo" onClick={() => navigate('shade')} /><Row icon="trophy" color="yellow" title="Mi aprendizaje" detail={`${session.done.length} actividades completadas`} onClick={() => navigate('progress')} /><Row icon="grid" title="Aplicaciones" detail="Todas las herramientas educativas" onClick={() => navigate('drawer')} /><div className="section-title"><h2>Prueba de protección</h2></div><Button variant="soft" icon="lock" onClick={() => { setBlockedTarget('el acceso a redes sociales'); navigate('blocked'); }}>Probar enlace a red social</Button><Button variant="soft" onClick={() => { setBlockedTarget('los sitios no aprobados'); navigate('blocked'); }}>Probar sitio restringido</Button><p className="small-note">Las restricciones y el PIN funcionan dentro de esta simulación web. Los datos se guardan en este navegador.</p><Button variant="ghost" icon="restart" onClick={reboot}>Reiniciar AprendeOS</Button></>;
    else if (route === 'family') body = <><Heading eyebrow="Perfil Estudiante" title="Tiempo para aprender">Acompaña la sesión desde el control familiar.</Heading>{adult ? <><div className="adult-badge"><Icon name="shield" size={16} />Acceso de adulto verificado</div><label className="field-label" htmlFor="limit">Límite por sesión</label><select id="limit" value={selectedLimit} onChange={event => setSelectedLimit(Number(event.target.value))}>{LIMITS.map(value => <option key={value} value={value}>{value} minutos</option>)}</select><Button onClick={() => { if (Date.now() >= adultUntil) { setAdultUntil(0); return; } patch({ limit: selectedLimit }); notify(`Límite aplicado · ${selectedLimit} minutos`); }}>Aplicar límite</Button><div className="family-time"><span>Tiempo disponible</span><strong>{formatDuration(session.limit * 60 - session.used)}</strong><small>Límite actual · {session.limit} minutos</small></div><Button variant="soft" onClick={() => { if (Date.now() >= adultUntil) return; patch({ used: 0 }); notify('Nueva sesión de estudio iniciada'); navigate('home'); }}>Iniciar nueva sesión de estudio</Button><Button variant="ghost" onClick={() => { setAdultUntil(0); notify('Acceso de adulto cerrado'); }}>Cerrar acceso de adulto</Button></> : <><div className="access-art"><Icon name="lock" size={49} /></div><p>Introduce el PIN de adulto para ajustar el tiempo. El acceso se cierra automáticamente después de tres minutos.</p><Button icon="lock" onClick={() => setPinOpen(true)}>{session.pin ? 'Introducir PIN' : 'Crear PIN de demostración'}</Button><p className="small-note">El PIN es local y sirve para demostrar el recorrido. Recuerda los cuatro dígitos que elijas.</p></>}</>;
    else if (route === 'blocked') body = <><div className="access-art peach"><Icon name="shield" size={49} /></div><Heading eyebrow="Perfil protegido" title="Este enlace está restringido">El perfil Estudiante restringe {blockedTarget}. Tienes un mundo educativo por explorar.</Heading><div className="insight peach"><Icon name="lock" /><p>El enlace de prueba permanece dentro de AprendeOS.</p></div><Button icon="book" onClick={() => navigate('library')}>Explorar la Enciclopedia</Button><Button variant="soft" onClick={() => navigate('home')}>Volver al escritorio</Button></>;
    else if (route === 'limit') body = <><div className="access-art yellow"><Icon name="time" size={49} /></div><Heading eyebrow="Tiempo de descansar" title="Una pausa también cuenta">Completaste los {session.limit} minutos de esta sesión. Descansa la vista y vuelve a descubrir después.</Heading><Button onClick={() => navigate('family')}>Pedir ayuda a un adulto</Button><Button variant="soft" onClick={lock}>Bloquear el celular</Button></>;
    else body = <><Heading title="Sigamos explorando" /><Button onClick={() => navigate('home')}>Volver al inicio</Button></>;
    content = <Page title={route.startsWith('article:') ? 'Enciclopedia' : titles[route] || 'AprendeOS'} back={back}>{body}</Page>;
  }

  return <MotionConfig reducedMotion="user"><main className="experience"><aside className="intro-panel"><div className="brand">aprende<span>OS</span><small>2</small></div><div className="intro-copy"><p className="eyebrow">Un celular para descubrir</p><h1>Menos distracciones.<br /><em>Más preguntas.</em></h1><p>Tu pequeño universo de libros, experimentos e ideas. Enciende la curiosidad.</p><div className="intro-chips"><span><Icon name="shield" size={16} />Perfil protegido</span><span><Icon name="star" size={16} />Aprender haciendo</span></div></div><p className="desktop-footnote">Prototipo interactivo de un sistema Android educativo.<br />Creado para explorar, practicar y compartir.</p></aside>
    <section className="phone-frame" aria-label="Simulador de celular AprendeOS"><button className="physical-power" onClick={lock} aria-label="Bloquear celular" /><div className={`phone-screen ${dark ? 'dark-screen' : ''}`} ref={phone} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {wallpaper && <div className="wallpaper" aria-hidden="true"><div className="wall-sun" /><div className="landscape hill-back" /><div className="landscape hill-mid" /><div className="landscape hill-front" /></div>}
      <div className="camera-hole" aria-hidden="true" />
      <button className="status-bar" disabled={booting || pinOpen} onClick={() => navigate('shade')} aria-label="Abrir ajustes rápidos"><span>{now ? formatTime(now) : '09:41'}</span><span className="status-indicators">{session.focus && <Icon name="moon" size={12} />}<Icon name={session.wifi ? 'wifi' : 'offline'} size={14} /><Icon name="battery" size={18} /></span></button>
      <div className="screen-content" ref={scrollArea} style={{ filter: `brightness(${session.brightness / 100})` }} aria-hidden={booting || pinOpen} inert={booting || pinOpen ? true : undefined}>
        <AnimatePresence mode="wait" initial={false}><motion.div key={route} className="route-content" initial={{ opacity: 0, y: 12, scale: .975 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .98 }} transition={{ duration: .17, ease: 'easeOut' }}>{content}</motion.div></AnimatePresence>
      </div>
      {!booting && route !== 'lock' && <nav className="android-nav" aria-label="Navegación Android"><button disabled={pinOpen} onClick={back} aria-label="Atrás"><Icon name="back" size={22} /></button><button disabled={pinOpen} onClick={() => navigate('home')} aria-label="Inicio"><Icon name="home" size={19} /></button><button disabled={pinOpen} onClick={() => navigate('recent')} aria-label="Aplicaciones recientes"><Icon name="recent" size={18} /></button></nav>}
      {route === 'lock' && <div className="gesture-bar" />}
      <AnimatePresence>{booting && <motion.div className="boot-screen" key={bootKey} exit={{ opacity: 0 }} transition={{ duration: .35 }}><motion.div className="boot-logo" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7 }}><div className="boot-icon"><Icon name="book" size={42} /></div>aprende<span>OS</span><small>Un mundo por aprender</small></motion.div><div className="boot-progress"><motion.span initial={{ width: '5%' }} animate={{ width: '100%' }} transition={{ duration: 2.4 }} /></div><div className="boot-footer"><Icon name="shield" size={15} />Preparando tu perfil protegido<span>Simulación basada en Android</span></div></motion.div>}</AnimatePresence>
      <AnimatePresence>{message && <motion.div className="toast" role="status" key={message} initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>{message}</motion.div>}</AnimatePresence>
      <AnimatePresence>{pinOpen && <PinDialog existingPin={session.pin} onClose={() => setPinOpen(false)} onAccept={pin => { if (!session.pin) patch({ pin }); setAdultUntil(Date.now() + 180000); setSelectedLimit(session.limit); setPinOpen(false); notify('Acceso de adulto abierto'); }} />}</AnimatePresence>
    </div></section>
    <aside className="companion-panel"><span className="version-label">AprendeOS 2.0</span><h2>Haz espacio<br />a la curiosidad.</h2><p>Desbloquea el celular, elige una app y descubre algo nuevo.</p><div className="desktop-actions"><button onClick={fullscreen}><Icon name="recent" size={17} />Pantalla completa</button><button onClick={reboot}><Icon name="restart" size={17} />Volver a encender</button></div><div className="companion-tip"><Icon name="shield" /><p>El control familiar se configura desde Ajustes con un PIN de demostración.</p></div>{storageError && <p className="storage-error" role="alert">El navegador no permite guardar los cambios.</p>}</aside>
  </main></MotionConfig>;
}

function PinDialog({ existingPin, onAccept, onClose }) {
  const [pin, setPin] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const previousFocus = useRef(null);
  useEffect(() => {
    previousFocus.current = document.activeElement;
    dialog.current?.querySelector('input')?.focus();
    return () => previousFocus.current?.focus();
  }, []);
  function submit(event) {
    event.preventDefault();
    if (!/^\d{4}$/.test(pin)) { setError('Escribe cuatro dígitos.'); return; }
    if (existingPin ? pin !== existingPin : pin !== confirmation) { setError(existingPin ? 'PIN incorrecto. Intenta de nuevo.' : 'Los dos PIN deben coincidir.'); return; }
    onAccept(pin);
  }
  function trapFocus(event) {
    if (event.key === 'Escape') { onClose(); return; }
    if (event.key !== 'Tab') return;
    const controls = [...dialog.current.querySelectorAll('button,input')];
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  return <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.form ref={dialog} role="dialog" aria-modal="true" aria-labelledby="pin-title" className="pin-dialog" initial={{ y: 30, scale: .96 }} animate={{ y: 0, scale: 1 }} onSubmit={submit} onKeyDown={trapFocus}><span className="icon-tile mint"><Icon name="lock" /></span><h2 id="pin-title">{existingPin ? 'Acceso de adulto' : 'Crea tu PIN'}</h2><p>{existingPin ? 'Introduce tu PIN de demostración para configurar el perfil.' : 'Elige cuatro dígitos que recordarás. Se guardan en este navegador.'}</p><label htmlFor="adult-pin">PIN de cuatro dígitos</label><input id="adult-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={pin} onChange={event => setPin(event.target.value.replace(/\D/g, ''))} required />{!existingPin && <><label htmlFor="confirm-pin">Repetir PIN</label><input id="confirm-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={confirmation} onChange={event => setConfirmation(event.target.value.replace(/\D/g, ''))} required /></>}<p className="form-error" role="alert">{error}</p><Button type="submit">{existingPin ? 'Entrar' : 'Guardar PIN y entrar'}</Button><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button></motion.form></motion.div>;
}
