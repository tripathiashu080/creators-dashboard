
import "./globals.css";

export const metadata = {
  title: "Creators.app | Dashboard",
  description: "Creator availability and booking management",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
