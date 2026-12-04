'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { activityLabel, apps, articles, bookPages, continents, questions } from '../lib/content';
import { advanceRobot } from '../lib/session.mjs';
import { AppIcon, Button, Heading, Icon, Row } from './ui';

export function LibraryApp({ navigate, session }) {
  const [search, setSearch] = useState('');
  const results = Object.entries(articles).filter(([, article]) => `${article.title} ${article.label}`.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
  return <>
    <Heading eyebrow="Una pregunta, un descubrimiento" title="Sigue tu curiosidad">Un pequeño viaje por las grandes ideas.</Heading>
    <input className="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar agua, energía, historia…" aria-label="Buscar un tema" />
    {!search && <button className="featured-article mint" onClick={() => navigate('article:nuclear')}><span className="feature-orbit"><Icon name="atom" size={65} /></span><span className="eyebrow">Tu próxima lectura</span><h2>¿De dónde viene la electricidad?</h2><span className="feature-meta"><Icon name="time" size={14} />2 minutos de curiosidad</span></button>}
    <div className="section-title"><h2>Explora la biblioteca</h2><span>{results.length} temas</span></div>
    {results.map(([id, article]) => <Row key={id} title={article.title} icon={article.icon} color={article.color} detail={`${article.label}${session.done.includes(`read:${id}`) ? ' · Leído' : ''}`} onClick={() => navigate(`article:${id}`)} />)}
    {!results.length && <p className="empty">Prueba con agua, energía, fuerza o historia.</p>}
    <Button variant="soft" icon="grid" onClick={() => navigate('subjects')}>Ver todas las materias</Button>
  </>;
}

export function ArticleApp({ id, navigate, complete, session, notify }) {
  const article = articles[id];
  if (!article) return <Heading title="Tema no encontrado">Regresa a la biblioteca para elegir otra lectura.</Heading>;
  const read = session.done.includes(`read:${id}`);
  return <>
    <Heading eyebrow={article.label} title={article.title} />
    <div className={`article-illustration ${article.color}`}><motion.div animate={{ rotate: [0, 6, 0, -6, 0] }} transition={{ duration: 8, repeat: Infinity }}><Icon name={article.icon} size={86} /></motion.div><span className="illustration-ring" /></div>
    <span className="reading-time"><Icon name="time" size={15} />{article.minutes} minutos de lectura</span>
    {article.paragraphs.map(text => <p className="reading-paragraph" key={text}>{text}</p>)}
    <div className="insight"><Icon name="star" /><div><strong>Quédate con esta idea</strong><p>{article.key}</p></div></div>
    <Button variant={read ? 'soft' : 'primary'} icon={read ? 'check' : 'bookmark'} onClick={() => { complete(`read:${id}`); notify('Lectura guardada en Mi aprendizaje'); }}>{read ? 'Lectura completada' : 'Marcar como leído'}</Button>
    <Button variant="soft" icon="star" onClick={() => navigate('quiz')}>Practicar con un reto</Button>
    <Row title={articles[article.related].title} detail="Sigue una conexión" icon="book" onClick={() => navigate(`article:${article.related}`)} />
  </>;
}

export function SubjectsApp({ navigate }) {
  return <><Heading eyebrow="Aprende a tu manera" title="Un mundo de materias">Elige un tema. Descubre hasta dónde te lleva.</Heading>
    <Row title="Historia" detail="Inventos que cambiaron la vida" color="yellow" onClick={() => navigate('article:history')} />
    <Row title="Física" detail="Fuerzas, movimiento y energía" icon="orbit" color="lavender" onClick={() => navigate('article:physics')} />
    <Row title="Electrónica" detail="Construye tu primer circuito" icon="settings" color="blue" onClick={() => navigate('electronics')} />
    <Row title="Programación" detail="Un robot sigue tus instrucciones" icon="code" color="peach" onClick={() => navigate('programming')} />
    <Row title="Naturaleza" detail="Sigue el viaje del agua" icon="drop" color="blue" onClick={() => navigate('article:water')} />
    <Row title="Lectura" detail="Una aventura entre páginas" icon="library" color="yellow" onClick={() => navigate('books')} />
  </>;
}

export function QuizApp({ complete, session, patch, navigate }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [mistake, setMistake] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[step];
  const correct = selected === question.correct;
  function answer(index) {
    if (correct) return;
    setSelected(index);
    if (index !== question.correct) setMistake(true);
    else if (!mistake) setScore(value => value + 1);
  }
  function next() {
    if (step === questions.length - 1) {
      complete('quiz');
      patch({ quizScores: { ...session.quizScores, latest: score } });
      setFinished(true);
    } else { setStep(value => value + 1); setSelected(null); setMistake(false); }
  }
  function restart() { setStep(0); setSelected(null); setMistake(false); setScore(0); setFinished(false); }
  if (finished) return <div className="quiz-result"><motion.div className="result-medal" initial={{ scale: 0, rotate: -35 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring' }}><Icon name="trophy" size={55} /></motion.div><p className="eyebrow">Actividad completada</p><h1>¡Una idea nueva para ti!</h1><p>Acertaste {score} de {questions.length} preguntas en el primer intento. También aprendemos cuando usamos una pista.</p><div className="insight"><Icon name="check" /><p>Tu resultado quedó guardado.</p></div><Button onClick={restart}>Volver a practicar</Button><Button variant="soft" onClick={() => navigate('library')}>Seguir explorando</Button></div>;
  return <><div className="section-title"><span className="eyebrow">Reto de Ciencias</span><span>{step + 1} / {questions.length}</span></div><div className="progress-track"><motion.div animate={{ width: `${step / questions.length * 100}%` }} /></div><Heading title={question.title} />
    <div className="answer-list">{question.answers.map((answerText, index) => <button key={answerText} disabled={correct} className={`answer ${selected === index ? (correct ? 'correct' : 'incorrect') : ''}`} onClick={() => answer(index)}><span>{String.fromCharCode(65 + index)}</span>{answerText}{selected === index && correct && <Icon name="check" size={18} />}</button>)}</div>
    {selected !== null && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`feedback ${correct ? 'success' : ''}`} role="status"><strong>{correct ? '¡Lo descubriste!' : 'Prueba otra vez'}</strong><p>{question.hint}</p></motion.div>}
    {correct ? <Button onClick={next}>{step === questions.length - 1 ? 'Ver resultado' : 'Siguiente pregunta'}</Button> : <Button variant="soft" icon="book" onClick={() => navigate(`article:${question.article}`)}>Consultar el artículo</Button>}
  </>;
}

export function LaboratoryApp({ complete }) {
  const [heating, setHeating] = useState(false);
  const [temperature, setTemperature] = useState(20);
  useEffect(() => {
    if (!heating || temperature >= 100) return;
    const timer = setInterval(() => setTemperature(value => Math.min(100, value + 5)), 250);
    return () => clearInterval(timer);
  }, [heating, temperature]);
  useEffect(() => { if (temperature === 100) complete('lab'); }, [temperature, complete]);
  return <><Heading eyebrow="Laboratorio virtual" title="El agua cambia de estado">Añade calor y observa cómo pasa de líquido a gas.</Heading><div className={`lab-scene ${heating ? 'heating' : ''}`}>
    <div className="temperature">{temperature} <small>°C</small></div><div className={`steam ${temperature >= 100 ? 'visible' : ''}`}><span /><span /><span /></div><div className="beaker"><motion.div className="water" animate={{ height: temperature >= 100 ? '45%' : '65%' }} /><div className="graduations">—<br />—<br />—</div>{heating && <div className="bubbles"><i /><i /><i /></div>}</div><div className="burner"><Icon name="flame" size={30} /></div>
    </div><div className="feedback" role="status"><strong>{temperature >= 100 ? 'Se forma vapor' : heating ? 'El agua recibe calor' : 'Agua líquida a 20 °C'}</strong><p>{temperature >= 100 ? 'En el modelo, el agua hierve a 100 °C. En la realidad, la temperatura de ebullición depende de la presión.' : 'Esta simulación representa de forma simplificada el calentamiento del agua.'}</p></div><Button disabled={heating && temperature < 100} onClick={() => { setHeating(!heating); setTemperature(20); }}>{heating ? temperature >= 100 ? 'Repetir experimento' : 'Calentando…' : 'Calentar el agua'}</Button></>;
}

export function CircuitApp({ complete }) {
  const [closed, setClosed] = useState(false);
  return <><Heading eyebrow="Electrónica" title="Dale luz a una idea">Cierra el circuito para que la corriente llegue a la lámpara.</Heading><div className={`circuit-scene ${closed ? 'closed' : ''}`}>
    <svg viewBox="0 0 300 220" role="img" aria-label={closed ? 'Circuito cerrado con lámpara encendida' : 'Circuito abierto con lámpara apagada'}><path className="wire" d="M80 48H235V170H170M140 170H65V85" /><path className="switch-wire" d={closed ? 'M65 85V48H80' : 'M65 85L38 54'} /><path d="M140 150V190M170 158V182" className="battery-lines" /><circle cx="235" cy="83" r="27" className="bulb" /><path d="m222 70 26 26m0-26-26 26" className="filament" /><text x="101" y="211">PILA</text></svg>
    </div><Button icon="play" onClick={() => { setClosed(value => !value); if (!closed) complete('circuit'); }}>{closed ? 'Abrir interruptor' : 'Cerrar interruptor'}</Button><div className="insight" role="status"><Icon name={closed ? 'check' : 'star'} /><p>{closed ? 'Circuito cerrado. La corriente circula y la luz se enciende.' : 'Circuito abierto. La lámpara permanece apagada.'}</p></div><p className="small-note">Modelo virtual de un circuito con pila de baja tensión.</p></>;
}

export function ProgrammingApp({ complete, notify }) {
  const [commands, setCommands] = useState([]);
  const [position, setPosition] = useState(0);
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [result, setResult] = useState('');
  const runId = useRef(0);
  useEffect(() => () => { runId.current += 1; }, []);
  async function execute() {
    if (!commands.length) { notify('Añade una instrucción para comenzar.'); return; }
    if (running) return;
    const id = ++runId.current;
    setRunning(true); setPosition(0); setResult('');
    let nextPosition = 0;
    for (let index = 0; index < commands.length; index += 1) {
      await new Promise(resolve => setTimeout(resolve, 450));
      if (id !== runId.current) return;
      setActiveStep(index);
      const target = advanceRobot(nextPosition, commands[index]);
      if (target === null) { setRunning(false); setResult('El robot llegó al borde. Cambia el orden de los pasos.'); return; }
      nextPosition = target;
      setPosition(target);
    }
    setRunning(false);
    if (nextPosition === 11) { complete('robot'); setResult('¡Llegaste a la estrella! Tu secuencia funciona.'); }
    else setResult('Todavía falta camino. Prueba otra secuencia.');
  }
  function add(command) { if (commands.length >= 12) return; setCommands(value => [...value, command]); }
  function reset() { runId.current += 1; setRunning(false); setCommands([]); setPosition(0); setActiveStep(-1); setResult(''); }
  return <><Heading eyebrow="Programación" title="Un robot, tus instrucciones">Ordena los pasos y lleva al robot hasta la estrella.</Heading><div className="robot-board">{Array.from({ length: 12 }, (_, index) => <div key={index} className={`robot-cell ${position === index ? 'occupied' : ''}`}>{position === index ? <motion.span layoutId="robot">🤖</motion.span> : index === 11 ? '⭐' : <span className="cell-dot" />}</div>)}</div><div className="split-buttons"><Button variant="soft" disabled={running || commands.length >= 12} onClick={() => add('right')}>Derecha</Button><Button variant="soft" disabled={running || commands.length >= 12} onClick={() => add('down')}>Abajo</Button></div><div className="code-panel">{commands.length ? commands.map((command, index) => <div key={index} className={activeStep === index ? 'active-line' : ''}><span>{index + 1}</span>{command === 'right' ? 'avanzarDerecha()' : 'avanzarAbajo()'}</div>) : <p>Tu programa comienza aquí.</p>}</div>{result && <p role="status" className="feedback">{result}</p>}<Button disabled={running} icon="play" onClick={execute}>{running ? 'Ejecutando…' : 'Ejecutar programa'}</Button><Button variant="soft" icon="restart" onClick={reset}>Reiniciar programa</Button></>;
}

export function BooksApp({ session, patch, complete, notify }) {
  const [index, setIndex] = useState(session.reading);
  const [large, setLarge] = useState(false);
  const content = bookPages[index];
  return <><div className="book-cover"><Icon name="library" size={42} /><p className="eyebrow">Un relato para imaginar</p><h1>El mapa de las preguntas</h1><span>Relato original de AprendeOS</span></div><div className="section-title"><span>Página {index + 1} de {bookPages.length}</span><button className="text-button" onClick={() => setLarge(value => !value)}>Texto {large ? 'normal' : 'grande'}</button></div><div className={`book-reading ${large ? 'large' : ''}`} key={index}><h2>{content[0]}</h2><p>{content[1]}</p><p>{content[2]}</p></div><Button icon="bookmark" variant="soft" onClick={() => { patch({ reading: index }); notify('Punto de lectura guardado'); }}>Guardar esta página</Button>{index === 0 ? <Button onClick={() => setIndex(1)}>Continuar lectura</Button> : <><Button onClick={() => { complete('book'); notify('¡Terminaste el relato!'); }}>Completar lectura</Button><Button variant="soft" onClick={() => setIndex(0)}>Página anterior</Button></>}</>;
}

export function AtlasApp({ complete }) {
  const [selected, setSelected] = useState(0);
  const continent = continents[selected];
  return <><Heading eyebrow="Atlas del mundo" title="Todo un planeta por explorar">Elige un continente para conocerlo un poco mejor.</Heading><div className="globe-scene"><motion.div key={continent.name} initial={{ rotate: -20, scale: .9 }} animate={{ rotate: 0, scale: 1 }}>{continent.emoji}</motion.div><span className="globe-orbit" /></div><div className="continent-tabs">{continents.map((item, index) => <button key={item.name} aria-pressed={selected === index} onClick={() => { setSelected(index); complete('atlas'); }}>{item.name}</button>)}</div><motion.div className="atlas-detail" key={selected} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><h2>{continent.name}</h2><p>{continent.detail}</p><div className="insight"><Icon name="star" /><p>{continent.fact}</p></div></motion.div></>;
}

export function ProgressApp({ session, navigate }) {
  return <><Heading eyebrow="Mi aprendizaje" title="Cada idea cuenta">Tus descubrimientos se guardan en este navegador.</Heading><div className="progress-summary"><Icon name="trophy" size={40} /><strong>{session.done.length}</strong><span>actividades completadas</span></div>{session.done.length ? session.done.map(id => <div className="completed-row" key={id}><Icon name="check" /><span>{activityLabel(id)}</span></div>) : <div className="empty">Empieza por una lectura o un pequeño experimento.</div>}<Button onClick={() => navigate('library')}>Descubrir otro tema</Button></>;
}

export function DrawerApp({ navigate }) {
  const [search, setSearch] = useState('');
  const filtered = apps.filter(app => app.name.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
  return <><Heading title="Todas tus apps">Herramientas para una mente curiosa.</Heading><input className="search" aria-label="Buscar una aplicación" placeholder="Buscar una app" value={search} onChange={e => setSearch(e.target.value)} /><div className="drawer-grid">{filtered.map(app => <AppIcon key={app.id} app={app} onClick={() => navigate(app.id)} />)}</div>{!filtered.length && <p className="empty">No encontramos esa aplicación.</p>}<Row icon="shield" title="Perfil protegido" detail="Control parental activo" onClick={() => navigate('settings')} /></>;
}
