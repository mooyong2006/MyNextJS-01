import { Prompt } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/ThemeProvider"; // 1. นำเข้า ThemeProvider

const prompt = Prompt({
  subsets: ["latin", "thai"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-prompt",
  display: "swap",
});

export const metadata = {
  title: "PetLet'scue - ช่วยเหลือและหาบ้านให้สัตว์จรจัด",
  description: "แพลตฟอร์มรับเลี้ยงสัตว์ แจ้งเหตุช่วยเหลือ และบริจาค",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    // 2. เพิ่ม suppressHydrationWarning ป้องกันแจ้งเตือนตอนสลับธีม
    <html
      lang="th"
      suppressHydrationWarning
      className={`${prompt.variable} h-full antialiased`}
    >
      {/* 3. เอา bg-black text-white ออก เพื่อให้ใช้พื้นหลังไล่เฉดจาก globals.css ตามธีมที่เลือก */}
      <body
        className="text-gray-900 dark:text-white min-h-screen flex flex-col font-sans overflow-x-hidden transition-colors duration-300"
        style={{ fontFamily: "var(--font-prompt), sans-serif" }}
      >
        {/* 4. ครอบเนื้อหาทั้งหมดด้วย ThemeProvider */}
        <ThemeProvider>
          <Navbar />

          <main className="flex-grow w-full">
            {children}
          </main>

          <Toaster
            position="bottom-center"
            containerStyle={{
              bottom: 20,
              left: 16,
              right: 16,
            }}
            toastOptions={{
              duration: 4000,
              style: {
                background: "#18181b",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: "600",
                padding: "14px 20px",
                width: "100%",
                maxWidth: "420px",
                borderRadius: "20px",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.2)",
                fontFamily: "var(--font-prompt), sans-serif",
                gap: "12px",
              },
              success: {
                iconTheme: {
                  primary: "#22c55e",
                  secondary: "#18181b",
                },
              },
              error: {
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "#18181b",
                },
              },
            }}
          />

          {/* 5. ปรับ Footer ให้รองรับทั้งโหมดกลางวัน (bg-white/80) และกลางคืน (dark:bg-zinc-950) */}
          <footer className="bg-white/80 dark:bg-zinc-950 backdrop-blur-md text-gray-500 dark:text-gray-400 text-center py-6 px-4 mt-12 border-t border-gray-200 dark:border-white/10 text-xs sm:text-sm transition-colors duration-300">
            <p>© 2026 PetLet&apos;scue. แพลตฟอร์มช่วยเหลือและหาบ้านให้สัตว์จรจัด</p>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}