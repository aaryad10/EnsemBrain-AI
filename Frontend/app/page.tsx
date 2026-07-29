// "use client";

// import { useState, useEffect } from "react";
// import { 
//   BrainCircuit, 
//   Users, 
//   Stethoscope, 
//   ArrowRight, 
//   CheckCircle
// } from "lucide-react";
// import { motion } from "framer-motion";

// export default function LandingPage() {
//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     setMounted(true);
    
//     // Auto-redirect if already logged in
//     const token = localStorage.getItem("token");
//     const role = localStorage.getItem("role");
    
//     if (token && role) {
//       if (role === "patient") {
//         window.location.href = "/dashboard";
//       } else if (role === "doctor") {
//         window.location.href = "/doctor-portal";
//       }
//     }
//   }, []);

//   if (!mounted) {
//     return null;
//   }

//   const section = {
//     hidden: { opacity: 0, y: 30 },
//     visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
//       {/* Header */}
//       <motion.header
//         initial={{ y: -60, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ duration: 0.5, ease: "easeOut" }}
//         className="glass-header fixed top-0 inset-x-0 z-50"
//       >
//         <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
//           <a href="/" className="flex items-center gap-2">
//             <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
//               <BrainCircuit className="w-6 h-6 text-white" />
//             </div>
//             <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
//           </a>

//           <div className="hidden md:flex items-center gap-6 text-sm">
//             <a href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">
//               Solutions
//             </a>
//             <a href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">
//               Who We Serve
//             </a>
//             <a href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">
//               About
//             </a>
//           </div>

//           <div className="flex items-center gap-2">
//             <a
//               href="/team"
//               className="px-4 py-2 rounded-lg text-white brand-gradient-bg hover:opacity-95"
//             >
//               Tumor Symptoms
//             </a>
//           </div>
//         </nav>
//       </motion.header>

//       {/* Hero Section */}
//       <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
//         <div className="mx-auto max-w-7xl">
//           <motion.div
//             variants={section}
//             initial="hidden"
//             animate="visible"
//             className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20"
//           >
//             {/* Left: Text */}
//             <div>
//               <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
//                 <span className="brand-gradient-text">AI-Powered</span><br />
//                 <span className="text-gray-800 dark:text-white">Brain Tumor Detection</span>
//               </h1>
//               <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
//                 EnsemBrain uses ensemble deep learning to detect brain tumors with high accuracy, 
//                 connecting patients with expert doctors for personalized care.
//               </p>
//               <div className="flex flex-col sm:flex-row gap-4">
//                 <a
//                   href="/login"
//                   className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 text-center font-medium"
//                 >
//                   Get Started as Patient
//                 </a>
//                 <a
//                   href="/doctor-portal"
//                   className="px-6 py-3 rounded-lg border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-gray-800 text-center font-medium"
//                 >
//                   Join as Doctor
//                 </a>
//               </div>
//             </div>

//             {/* Right: Image */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.98 }}
//               animate={{ opacity: 1, scale: 1 }}
//               transition={{ duration: 0.6, delay: 0.2 }}
//               className="relative"
//             >
//               <div className="relative rounded-2xl overflow-hidden shadow-2xl">
//                 <img 
//                   src="/doctor.jpg" 
//                   alt="Medical Professional" 
//                   className="w-full h-auto object-cover"
//                 />
//                 {/* Overlay badge */}
//                 <div className="absolute bottom-6 left-6 right-6 glass-card p-4 backdrop-blur-md bg-white/90 dark:bg-gray-900/90 rounded-xl">
//                   <p className="text-sm font-semibold text-gray-800 dark:text-white">
//                     95%+ Accuracy Rate
//                   </p>
//                   <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
//                     Powered by Ensemble Deep Learning
//                   </p>
//                 </div>
//               </div>
//             </motion.div>
//           </motion.div>

//           {/* Two Cards: Patient & Doctor */}
//           <motion.div
//             variants={section}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.3 }}
//             className="grid md:grid-cols-2 gap-6 mb-20"
//           >
//             {/* Patient Card */}
//             <div
//               className="glass-card p-8 dark:bg-gray-800/50 cursor-pointer group hover:scale-[1.02] hover:-translate-y-1 transition-all"
//               onClick={() => window.location.href = "/login"}
//             >
//               <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
//                 <Users className="w-8 h-8 text-blue-600" />
//               </div>

//               <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
//                 I'm a Patient
//               </h3>

//               <p className="text-gray-600 dark:text-gray-400 mb-6">
//                 Upload your MRI scan for AI-powered analysis and connect with expert doctors.
//               </p>

//               <ul className="space-y-3 mb-6">
//                 <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
//                   <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
//                   <span>Instant AI Analysis</span>
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
//                   <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
//                   <span>Expert Doctor Consultation</span>
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
//                   <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
//                   <span>72 Hours Free Chat</span>
//                 </li>
//               </ul>

//               <div className="flex items-center justify-between">
//                 <span className="text-blue-600 dark:text-blue-400 font-medium group-hover:underline">
//                   Continue as Patient
//                 </span>
//                 <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
//               </div>
//             </div>

//             {/* Doctor Card */}
//             <div
//               className="glass-card p-8 dark:bg-gray-800/50 cursor-pointer group hover:scale-[1.02] hover:-translate-y-1 transition-all"
//               onClick={() => window.location.href = "/doctor-portal"}
//             >
//               <div className="w-16 h-16 rounded-2xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
//                 <Stethoscope className="w-8 h-8 text-green-600" />
//               </div>

//               <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
//                 I'm a Doctor
//               </h3>

//               <p className="text-gray-600 dark:text-gray-400 mb-6">
//                 Join our network and provide expert medical consultations to patients.
//               </p>

//               <ul className="space-y-3 mb-6">
//                 <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
//                   <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
//                   <span>AI-Assisted Diagnosis</span>
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
//                   <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
//                   <span>Patient Management</span>
//                 </li>
//                 <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
//                   <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
//                   <span>Flexible Scheduling</span>
//                 </li>
//               </ul>

//               <div className="flex items-center justify-between">
//                 <span className="text-green-600 dark:text-green-400 font-medium group-hover:underline">
//                   Continue as Doctor
//                 </span>
//                 <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-1 transition-transform" />
//               </div>
//             </div>
//           </motion.div>

//           {/* Specialties */}
//           <motion.div
//             variants={section}
//             initial="hidden"
//             whileInView="visible"
//             viewport={{ once: true, amount: 0.5 }}
//             className="text-center"
//           >
//             <h2 className="text-3xl font-bold mb-8 brand-gradient-text">Specialties We Cover</h2>
//             <div className="flex flex-wrap justify-center gap-3">
//               {["Glioma", "Meningioma", "Pituitary Tumor", "No Tumor"].map((label) => (
//                 <span
//                   key={label}
//                   className="px-4 py-2 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200
//                              hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
//                 >
//                   {label}
//                 </span>
//               ))}
//             </div>
//           </motion.div>
//         </div>
//       </section>
//     </div>
//   );
// }



"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  BrainCircuit, 
  Users, 
  Stethoscope, 
  ArrowRight, 
  CheckCircle,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram
} from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Auto-redirect if already logged in
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
    if (token && role) {
      if (role === "patient") {
        window.location.href = "/dashboard";
      } else if (role === "doctor") {
        window.location.href = "/doctor-portal";
      }
    }
  }, []);

  if (!mounted) {
    return null;
  }

  const section = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Header */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-header fixed top-0 inset-x-0 z-50"
      >
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl brand-gradient-bg flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold brand-gradient-text">EnsemBrain</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/solutions" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">
              Solutions
            </Link>
            <Link href="/who-we-serve" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">
              Who We Serve
            </Link>
            <Link href="/about" className="text-black-600 dark:text-black-300 hover:text-blue-600 brand-gradient-text">
              About
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/team"
              className="px-4 py-2 rounded-lg text-white brand-gradient-bg hover:opacity-95"
            >
              Tumor Symptoms
            </Link>
          </div>
        </nav>
      </motion.header>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={section}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20"
          >
            {/* Left: Text */}
            <div>
              <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
                <span className="brand-gradient-text">AI-Powered</span><br />
                <span className="text-gray-800 dark:text-white">Brain Tumor Detection</span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
                EnsemBrain uses ensemble deep learning to detect brain tumors with high accuracy, 
                connecting patients with expert doctors for personalized care.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/login"
                  className="px-6 py-3 rounded-lg text-white brand-gradient-bg hover:opacity-95 text-center font-medium"
                >
                  Get Started as Patient
                </Link>
                <Link
                  href="/doctor-portal"
                  className="px-6 py-3 rounded-lg border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-gray-800 text-center font-medium"
                >
                  Join as Doctor
                </Link>
              </div>
            </div>

            {/* Right: Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src="/doctor.jpg" 
                  alt="Medical Professional" 
                  className="w-full h-auto object-cover"
                />
                {/* Overlay badge */}
                <div className="absolute bottom-6 left-6 right-6 glass-card p-4 backdrop-blur-md bg-white/90 dark:bg-gray-900/90 rounded-xl">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    95%+ Accuracy Rate
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Powered by Ensemble Deep Learning
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Two Cards: Patient & Doctor */}
          <motion.div
            variants={section}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="grid md:grid-cols-2 gap-6 mb-20"
          >
            {/* Patient Card */}
            <div
              className="glass-card p-8 dark:bg-gray-800/50 cursor-pointer group hover:scale-[1.02] hover:-translate-y-1 transition-all"
              onClick={() => window.location.href = "/login"}
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-blue-600" />
              </div>

              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
                I'm a Patient
              </h3>

              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Upload your MRI scan for AI-powered analysis and connect with expert doctors.
              </p>

              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Instant AI Analysis</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Expert Doctor Consultation</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>72 Hours Free Chat</span>
                </li>
              </ul>

              <div className="flex items-center justify-between">
                <span className="text-blue-600 dark:text-blue-400 font-medium group-hover:underline">
                  Continue as Patient
                </span>
                <ArrowRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Doctor Card */}
            <div
              className="glass-card p-8 dark:bg-gray-800/50 cursor-pointer group hover:scale-[1.02] hover:-translate-y-1 transition-all"
              onClick={() => window.location.href = "/doctor-portal"}
            >
              <div className="w-16 h-16 rounded-2xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Stethoscope className="w-8 h-8 text-green-600" />
              </div>

              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
                I'm a Doctor
              </h3>

              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Join our network and provide expert medical consultations to patients.
              </p>

              <ul className="space-y-3 mb-6">
                <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>AI-Assisted Diagnosis</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Patient Management</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span>Flexible Scheduling</span>
                </li>
              </ul>

              <div className="flex items-center justify-between">
                <span className="text-green-600 dark:text-green-400 font-medium group-hover:underline">
                  Continue as Doctor
                </span>
                <ArrowRight className="w-5 h-5 text-green-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.div>

          {/* Specialties */}
          <motion.div
            variants={section}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.5 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold mb-8 brand-gradient-text">Specialties We Cover</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {["Glioma", "Meningioma", "Pituitary Tumor", "No Tumor"].map((label) => (
                <span
                  key={label}
                  className="px-4 py-2 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200
                             hover:bg-blue-100 transition dark:bg-gray-800 dark:text-blue-300 dark:border-gray-700"
                >
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            {/* About */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                  <BrainCircuit className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">EnsemBrain</span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                AI-powered brain tumor detection platform connecting patients with expert neurologists for better healthcare outcomes.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-bold text-lg mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/faq" className="text-gray-400 hover:text-white transition-colors">FAQ</Link></li>
                <li><Link href="/resources" className="text-gray-400 hover:text-white transition-colors">Educational Resources</Link></li>
                <li><Link href="/doctors" className="text-gray-400 hover:text-white transition-colors">Find Doctors</Link></li>
                <li><Link href="/team" className="text-gray-400 hover:text-white transition-colors">Tumor Symptoms</Link></li>
                <li><Link href="/emergency" className="text-gray-400 hover:text-red-400 transition-colors font-medium">Emergency Resources</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3 className="font-bold text-lg mb-4">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/privacy-terms" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/privacy-terms" className="text-gray-400 hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="/about" className="text-gray-400 hover:text-white transition-colors">About Us</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-bold text-lg mb-4">Contact</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2 text-gray-400">
                  <Mail className="w-4 h-4" />
                  <a href="mailto:support.ensembrain@gmail.com" className="hover:text-white transition-colors">
                    support.ensembrain@gmail.com
                  </a>
                </li>
                <li className="flex items-center gap-2 text-gray-400">
                  <Phone className="w-4 h-4" />
                  <a href="tel:+919320761875" className="hover:text-white transition-colors">
                    +91 9320761876
                  </a>
                </li>
                <li className="flex items-start gap-2 text-gray-400">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>Pune, Maharashtra, India</span>
                </li>
              </ul>

              {/* Social Links */}
              <div className="flex gap-3 mt-4">
                <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-400 transition-colors">
                  <Twitter className="w-4 h-4" />
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-700 transition-colors">
                  <Linkedin className="w-4 h-4" />
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-pink-600 transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">
            <p>© 2025 EnsemBrain. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="/privacy-terms" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="/privacy-terms" className="hover:text-white transition-colors">Terms</Link>
              <Link href="/emergency" className="hover:text-red-400 transition-colors">Emergency</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}