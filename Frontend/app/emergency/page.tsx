'use client';

import React from 'react';
import Link from 'next/link';
import { BrainCircuit, AlertTriangle, Phone, MapPin, Hospital, Clock, Ambulance } from 'lucide-react';

export default function EmergencyResources() {
  const warningSymptoms = [
    {
      symptom: 'Sudden Severe Headache',
      description: 'Worst headache of your life, often described as "thunderclap"',
      urgency: 'critical'
    },
    {
      symptom: 'Sudden Vision Loss',
      description: 'Complete or partial loss of vision in one or both eyes',
      urgency: 'critical'
    },
    {
      symptom: 'Seizures',
      description: 'First-time seizure or multiple seizures in succession',
      urgency: 'critical'
    },
    {
      symptom: 'Sudden Confusion or Disorientation',
      description: 'Unable to recognize people, places, or unable to speak coherently',
      urgency: 'critical'
    },
    {
      symptom: 'Loss of Consciousness',
      description: 'Fainting, blackouts, or inability to stay awake',
      urgency: 'critical'
    },
    {
      symptom: 'Weakness or Paralysis',
      description: 'Sudden weakness on one side of body, face drooping, arm drift',
      urgency: 'critical'
    },
    {
      symptom: 'Severe Vomiting',
      description: 'Persistent vomiting with severe headache and stiff neck',
      urgency: 'high'
    },
    {
      symptom: 'Balance Problems',
      description: 'Sudden inability to walk, dizziness, loss of coordination',
      urgency: 'high'
    }
  ];

  const emergencyContacts = [
    {
      name: 'National Emergency Number',
      number: '112',
      description: 'All-in-one emergency number (Ambulance, Police, Fire)',
      icon: Phone,
      color: 'red'
    },
    {
      name: 'Ambulance Services',
      number: '108',
      description: 'State ambulance services (Free in most states)',
      icon: Ambulance,
      color: 'blue'
    },
    {
      name: 'AIIMS Emergency',
      number: '011-26588500',
      description: 'All India Institute of Medical Sciences, New Delhi',
      icon: Hospital,
      color: 'green'
    }
  ];

  const neurocareHospitals = [
    {
      name: 'AIIMS (All India Institute of Medical Sciences)',
      location: 'New Delhi',
      specialties: 'Comprehensive neuro care, 24/7 emergency',
      phone: '011-26588500'
    },
    {
      name: 'Apollo Hospitals',
      location: 'Multiple locations nationwide',
      specialties: 'Neuro surgery, stroke center, critical care',
      phone: '1860-500-1066'
    },
    {
      name: 'Fortis Memorial Research Institute',
      location: 'Gurugram, Haryana',
      specialties: 'Advanced neurology, brain tumor surgery',
      phone: '0124-496-2200'
    },
    {
      name: 'KEM Hospital',
      location: 'Mumbai, Maharashtra',
      specialties: '24/7 neuro emergency, stroke unit',
      phone: '022-2410-7000'
    },
    {
      name: 'Manipal Hospitals',
      location: 'Bangalore, Karnataka',
      specialties: 'Comprehensive neurosciences department',
      phone: '080-2502-4444'
    },
    {
      name: 'NIMHANS',
      location: 'Bangalore, Karnataka',
      specialties: 'Premier neuroscience institute',
      phone: '080-2699-5000'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="glass-header fixed top-0 inset-x-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              EnsemBrain
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 transition-colors">
              Home
            </Link>
            <Link href="/emergency" className="text-red-600 dark:text-red-400 font-medium">
              Emergency
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-6xl mx-auto">
          {/* Alert Banner */}
          <div className="mb-8 bg-red-600 text-white rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-4">
              <AlertTriangle className="w-12 h-12 flex-shrink-0 animate-pulse" />
              <div>
                <h2 className="text-2xl font-bold mb-2">Medical Emergency?</h2>
                <p className="text-lg mb-3">If you're experiencing severe symptoms, call emergency services immediately.</p>
                <div className="flex gap-4">
                  <a
                    href="tel:112"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-red-600 rounded-lg font-bold hover:bg-gray-100 transition-colors"
                  >
                    <Phone className="w-5 h-5" />
                    Call 112 Now
                  </a>
                  <a
                    href="tel:108"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 text-white border-2 border-white rounded-lg font-bold hover:bg-white/30 transition-colors"
                  >
                    <Ambulance className="w-5 h-5" />
                    Ambulance 108
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Emergency Resources
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Recognize warning signs and know where to get immediate help for neurological emergencies.
            </p>
          </div>

          {/* Warning Symptoms */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-red-600" />
              Seek Immediate Help If You Experience
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {warningSymptoms.map((item, index) => (
                <div
                  key={index}
                  className={`bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-xl shadow-lg border-l-4 p-5 ${
                    item.urgency === 'critical' 
                      ? 'border-red-600' 
                      : 'border-orange-600'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Clock className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                      item.urgency === 'critical' 
                        ? 'text-red-600' 
                        : 'text-orange-600'
                    }`} />
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-1">
                        {item.symptom}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {item.description}
                      </p>
                      {item.urgency === 'critical' && (
                        <span className="inline-block mt-2 px-2 py-1 rounded-full text-xs font-bold bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">
                          CRITICAL - Call 112
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Emergency Contacts */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <Phone className="w-8 h-8 text-blue-600" />
              Emergency Helplines
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {emergencyContacts.map((contact, index) => {
                const Icon = contact.icon;
                return (
                  <a
                    key={index}
                    href={`tel:${contact.number}`}
                    className="bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:scale-105 transition-transform"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-${contact.color}-100 dark:bg-${contact.color}-900/20 flex items-center justify-center mb-4`}>
                      <Icon className={`w-6 h-6 text-${contact.color}-600`} />
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-2">{contact.name}</h3>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">{contact.number}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{contact.description}</p>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Hospitals */}
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <Hospital className="w-8 h-8 text-green-600" />
              Neuro Care Hospitals in India
            </h2>
            <div className="space-y-4">
              {neurocareHospitals.map((hospital, index) => (
                <div
                  key={index}
                  className="bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{hospital.name}</h3>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <MapPin className="w-4 h-4" />
                          <span>{hospital.location}</span>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400">{hospital.specialties}</p>
                      </div>
                    </div>
                    <a
                      href={`tel:${hospital.phone}`}
                      className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-95 transition-opacity"
                    >
                      <Phone className="w-4 h-4" />
                      {hospital.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* When NOT to Use Emergency */}
          <section className="mb-12">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">When to Use EnsemBrain Instead</h3>
              <p className="text-gray-700 dark:text-gray-300 mb-3">
                For non-emergency situations, EnsemBrain can help with:
              </p>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Routine MRI analysis and tumor screening</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Second opinions on existing diagnoses</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Monitoring tumor progression over time</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Connecting with specialists for planned consultations</span>
                </li>
              </ul>
              <Link
                href="/login"
                className="inline-block mt-4 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-95 transition-opacity"
              >
                Get Started with EnsemBrain
              </Link>
            </div>
          </section>

          {/* Disclaimer */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6 text-center">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>Important:</strong> This page provides general guidance only. In a medical emergency, always call emergency services (112/108) 
              or go to the nearest hospital immediately. Do not delay seeking help to consult this website.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}