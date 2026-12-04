'use client';

import { ArrowLeft, Atom, BatteryFull, BookOpen, Bookmark, Check, ChevronRight, Circle, Clock3, Code2, Droplets, Flame, FlaskConical, Globe2, Grid2X2, Library, LockKeyhole, Moon, NotebookPen, Orbit, Play, RotateCcw, Settings2, ShieldCheck, Sparkles, Square, Sun, Trophy, UserRound, Volume2, Wifi, WifiOff, X } from 'lucide-react';

const icons = { back: ArrowLeft, atom: Atom, battery: BatteryFull, book: BookOpen, bookmark: Bookmark, check: Check, chevron: ChevronRight, home: Circle, time: Clock3, code: Code2, drop: Droplets, flame: Flame, flask: FlaskConical, globe: Globe2, grid: Grid2X2, library: Library, lock: LockKeyhole, moon: Moon, note: NotebookPen, orbit: Orbit, play: Play, restart: RotateCcw, settings: Settings2, shield: ShieldCheck, star: Sparkles, recent: Square, sun: Sun, trophy: Trophy, user: UserRound, volume: Volume2, wifi: Wifi, offline: WifiOff, close: X };

export function Icon({ name, size = 22, ...props }) {
  const Component = icons[name] || BookOpen;
  return <Component size={size} strokeWidth={1.7} aria-hidden="true" {...props} />;
}

export function Button({ children, variant = 'primary', icon, ...props }) {
  return <button className={`button ${variant}`} {...props}>{icon && <Icon name={icon} size={18} />}{children}</button>;
}

export function AppIcon({ app, onClick, compact = false }) {
  return <button className={`app-icon ${compact ? 'compact' : ''}`} onClick={onClick}>
    <span className={`icon-tile ${app.color}`}><Icon name={app.icon} size={27} /></span>
    <span>{app.name}</span>
  </button>;
}

export function Page({ title, back, children, className = '' }) {
  return <article className={`app-page ${className}`}>
    <header className="app-header"><button className="icon-button" onClick={back} aria-label="Atrás"><Icon name="back" /></button><strong>{title}</strong><span className="app-header-dot" /></header>
    <div className="app-body">{children}</div>
  </article>;
}

export function Row({ icon = 'book', color = 'mint', title, detail, onClick }) {
  return <button className="list-row" onClick={onClick}>
    <span className={`icon-tile small ${color}`}><Icon name={icon} /></span>
    <span className="row-copy"><strong>{title}</strong>{detail && <small>{detail}</small>}</span>
    <Icon name="chevron" size={17} />
  </button>;
}

export function Heading({ eyebrow, title, children }) {
  return <div className="page-heading">{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{children && <p className="muted">{children}</p>}</div>;
}
