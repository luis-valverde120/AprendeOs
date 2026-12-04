import './globals.css';

export const metadata = {
  title: 'AprendeOS 2 · Un celular para descubrir',
  description: 'Simulador educativo Android con enciclopedia, experimentos, programación, lectura y control familiar.',
  applicationName: 'AprendeOS',
};

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#113c38' };

export default function RootLayout({ children }) {
  return <html lang="es"><body>{children}</body></html>;
}
