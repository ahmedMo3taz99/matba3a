import GlobalStyles from "./globals";

export const metadata = {
  title: "نظام إدارة مخازن المطبعة",
  description: "نظام متكامل لإدارة مخازن المطبعة والحسابات",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <GlobalStyles />
        {children}
      </body>
    </html>
  );
}
