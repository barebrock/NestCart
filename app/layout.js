import './globals.css';
import Nav from '../components/Nav';

export const metadata = {
  title: 'NestCart — MenuWise',
  description: 'Meal planning and supply management for Blessed Nest group homes',
  manifest: '/manifest.json',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#d8802d',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="NestCart" />
      </head>
      <body className="bg-gray-50 text-gray-900 pb-20">
        <div className="max-w-lg mx-auto px-4">
          {children}
        </div>
        <Nav />
      </body>
    </html>
  );
}
