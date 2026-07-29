// import Link from "next/link";
// import { Brain } from "lucide-react";

// export default function LetsConnectPage() {
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-700">
//       <header className="bg-purple-800 text-white py-6 shadow-lg">
//         <div className="container mx-auto px-4 flex justify-between items-center">
//           <Link href="/" className="flex items-center text-2xl font-bold text-white hover:text-purple-200 transition-colors">
//             <Brain className="mr-2" /> EnsemBrain
//           </Link>
//           <nav className="hidden md:flex space-x-4">
//             <Link href="/solutions" className="hover:text-purple-200 transition-colors">Solutions</Link>
//             <Link href="/who-we-serve" className="hover:text-purple-200 transition-colors">Who We Serve</Link>
//             <Link href="/about" className="hover:text-purple-200 transition-colors">About</Link>
//           </nav>
//           <div className="flex space-x-4">
//             <Link href="/login" className="bg-purple-600 px-4 py-2 rounded-lg hover:bg-purple-700 transition-all text-white">Login</Link>
//             <Link href="/team" className="bg-purple-600 px-4 py-2 rounded-lg hover:bg-purple-700 transition-all text-white">Meet Our Team</Link>
//           </div>
//         </div>
//       </header>

//       <section className="py-20 bg-gradient-to-r from-purple-100 to-purple-300 text-gray-900 dark:text-gray-100 flex justify-center items-center">
//         <div className="p-6 bg-gray-700/80 rounded-lg shadow-md text-center max-w-2xl">
//           <h1 className="text-4xl md:text-5xl font-bold mb-4">Let's Connect</h1>
//           <p className="mb-6 text-lg">Get in touch with EnsemBrain to explore how we can assist with your MRI analysis needs or collaborate with our team.</p>
//         </div>
//       </section>

//       <section className="py-12 bg-gray-900 text-white">
//         <div className="container mx-auto px-4 text-center">
//           <h2 className="text-3xl font-bold mb-8">Contact Information</h2>
//           <div className="flex flex-col items-center gap-4">
//             <p className="text-lg">Primary Contact: aarya.deshpande231@vit.edu</p>
//             <p className="text-lg">Alternate Contact: kalpesh.devre23@vit.edu</p>
//             <div className="flex space-x-4 mt-4">
//               <Link href="/solutions" className="bg-purple-600 px-4 py-2 rounded-full hover:bg-purple-700 transition-all shadow-md">
//                 Back to Solutions
//               </Link>
//               <Link href="/who-we-serve" className="bg-purple-600 px-4 py-2 rounded-full hover:bg-purple-700 transition-all shadow-md">
//                 Back to Who We Serve
//               </Link>
//             </div>
//           </div>
//         </div>
//       </section>

//       <footer className="bg-gray-800 text-white">
//         <div className="container mx-auto px-4 py-2">
//           <p className="text-sm text-left">10:02 PM IST, Wednesday, August 20, 2025</p>
//           <p className="text-sm text-left mt-1">© 2025 EnsemBrain. All rights reserved.</p>
//         </div>
//       </footer>
//     </div>
//   );
// }

"use client";

import Link from "next/link";
import { Brain } from "lucide-react";
import { BrainCircuit } from "lucide-react"; // Added for consistency with logo
import { motion } from "framer-motion";

export default function LetsConnectPage() {
  const section = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-header fixed top-0 inset-x-0 z-50"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Solutions</Link>
            <Link href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">Who We Serve</Link>
            <Link href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">About</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/team"
              className="px-4 py-2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
            >
              Tumor Symptoms
            </Link>
          </div>
        </div>
      </motion.header>

      <main className="flex-grow flex items-center justify-center bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 pt-16 p-4">
        <div className="text-center max-w-7xl">
          <motion.div
            variants={section}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            className="flex flex-col items-center"
          >
            <div className="glass-card p-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 brand-gradient-text text-center">
                Let's Connect
              </h1>
              <p className="mb-6 text-lg text-black-600 dark:text-black-300 brand-gradient-text text-center">
                Get in touch with EnsemBrain to explore how we can assist with your MRI analysis needs or collaborate with our team.
              </p>
            </div>

            <motion.div
              variants={section}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.5 }}
              className="mt-8 text-center"
            >
              <h2 className="text-3xl font-bold mb-8 brand-gradient-text">Contact Information</h2>
              <div className="flex flex-col items-center gap-4">
                <p className="text-lg text-black-600 dark:text-gray-300">Primary Contact: aarya.deshpande231@vit.edu</p>
                <p className="text-lg text-black-600 dark:text-gray-300">Alternate Contact: kalpesh.devre23@vit.edu</p>
                <div className="flex space-x-4 mt-4">
                  <Link
                    href="/solutions"
                    className="px-4 py-2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
                  >
                    Back to Solutions
                  </Link>
                  <Link
                    href="/who-we-serve"
                    className="px-4 py-2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
                  >
                    Back to Who We Serve
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </main>

      <footer className="bg-gray-800 text-white">
        <div className="container mx-auto px-4 py-2">
          <p className="text-sm text-left mt-1">© 2025 EnsemBrain. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}