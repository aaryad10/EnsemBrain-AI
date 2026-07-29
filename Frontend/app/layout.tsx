// // VERSION : 19-08-2025 | 20:56 IST

// import type React from "react"
// import type { Metadata } from "next"
// import { Poppins } from "next/font/google"
// import "./globals.css"

// // Initialize the Poppins font with Next.js font optimization
// const poppins = Poppins({
//   subsets: ["latin"],
//   weight: ["300", "400", "500", "600", "700", "800"],
//   variable: "--font-poppins",
//   display: "swap",
// })

// export const metadata: Metadata = {
//   title: "EnsemBrain",
//   description: "AI-Guided Brain Tumor Diagnosis",
//   generator: 'v0.dev'
// }

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode
// }) {
//   return (
//     <html lang="en" className={poppins.variable}>
//       <body>{children}</body>
//     </html>
//   )
// }

import type React from "react"
import type { Metadata } from "next"
import { Poppins } from "next/font/google"
import "./globals.css"

// Initialize the Poppins font with Next.js font optimization
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",   // this makes .variable available
  display: "swap",
})

export const metadata: Metadata = {
  title: "EnsemBrain",
  description: "AI-Guided Brain Tumor Diagnosis",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={poppins.variable}> 
      <body className="font-sans">{children}</body>
    </html>
  )
}

