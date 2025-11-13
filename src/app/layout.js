import './globals.css';

export const metadata = {
  title: 'School Students Management',
  description: 'Manage student data',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100">{children}</body>
    </html>
  );
}