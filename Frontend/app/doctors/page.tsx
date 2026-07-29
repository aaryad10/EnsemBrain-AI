'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BrainCircuit, Search, MapPin, Award, Star, Calendar, Filter } from 'lucide-react';

export default function DoctorDirectory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');

  const doctors = [
    {
      id: 1,
      name: 'Dr. Rajesh Kumar',
      specialization: 'Neurosurgeon',
      experience: 15,
      location: 'Mumbai, Maharashtra',
      rating: 4.8,
      reviews: 127,
      expertise: ['Glioma Surgery', 'Tumor Resection', 'Brain Mapping'],
      available: true,
      consultationFee: 1500,
      image: '👨‍⚕️'
    },
    {
      id: 2,
      name: 'Dr. Priya Sharma',
      specialization: 'Neurologist',
      experience: 12,
      location: 'Delhi, Delhi',
      rating: 4.9,
      reviews: 203,
      expertise: ['Meningioma', 'Epilepsy', 'Neuro-oncology'],
      available: true,
      consultationFee: 1200,
      image: '👩‍⚕️'
    },
    {
      id: 3,
      name: 'Dr. Amit Patel',
      specialization: 'Radiologist',
      experience: 10,
      location: 'Pune, Maharashtra',
      rating: 4.7,
      reviews: 95,
      expertise: ['MRI Analysis', 'Brain Imaging', 'Tumor Detection'],
      available: false,
      consultationFee: 1000,
      image: '👨‍⚕️'
    },
    {
      id: 4,
      name: 'Dr. Sneha Reddy',
      specialization: 'Neurosurgeon',
      experience: 18,
      location: 'Bangalore, Karnataka',
      rating: 4.9,
      reviews: 156,
      expertise: ['Pituitary Surgery', 'Minimally Invasive', 'Endoscopic Surgery'],
      available: true,
      consultationFee: 1800,
      image: '👩‍⚕️'
    },
    {
      id: 5,
      name: 'Dr. Vikram Singh',
      specialization: 'Neuro-oncologist',
      experience: 14,
      location: 'Chennai, Tamil Nadu',
      rating: 4.8,
      reviews: 142,
      expertise: ['Glioma Treatment', 'Chemotherapy', 'Radiation Therapy'],
      available: true,
      consultationFee: 1600,
      image: '👨‍⚕️'
    },
    {
      id: 6,
      name: 'Dr. Kavita Desai',
      specialization: 'Neurologist',
      experience: 9,
      location: 'Ahmedabad, Gujarat',
      rating: 4.6,
      reviews: 78,
      expertise: ['Headache Disorders', 'Tumor Diagnosis', 'Patient Care'],
      available: true,
      consultationFee: 900,
      image: '👩‍⚕️'
    }
  ];

  const specializations = [
    { id: 'all', label: 'All Specializations' },
    { id: 'neurosurgeon', label: 'Neurosurgeon' },
    { id: 'neurologist', label: 'Neurologist' },
    { id: 'radiologist', label: 'Radiologist' },
    { id: 'neuro-oncologist', label: 'Neuro-oncologist' }
  ];

  const cities = [
    { id: 'all', label: 'All Cities' },
    { id: 'mumbai', label: 'Mumbai' },
    { id: 'delhi', label: 'Delhi' },
    { id: 'bangalore', label: 'Bangalore' },
    { id: 'pune', label: 'Pune' },
    { id: 'chennai', label: 'Chennai' },
    { id: 'ahmedabad', label: 'Ahmedabad' }
  ];

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecialization = selectedSpecialization === 'all' || 
                                  doctor.specialization.toLowerCase() === selectedSpecialization.toLowerCase();
    const matchesCity = selectedCity === 'all' || 
                       doctor.location.toLowerCase().includes(selectedCity.toLowerCase());
    return matchesSearch && matchesSpecialization && matchesCity;
  });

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
            <Link href="/doctors" className="text-blue-600 dark:text-blue-400 font-medium">
              Find Doctors
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Find Expert Doctors
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Connect with board-certified neurologists and neurosurgeons specializing in brain tumor care.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="mb-10 space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by doctor name or specialization..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <select
                  value={selectedSpecialization}
                  onChange={(e) => setSelectedSpecialization(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {specializations.map(spec => (
                    <option key={spec.id} value={spec.id}>{spec.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {cities.map(city => (
                    <option key={city.id} value={city.id}>{city.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6 text-gray-600 dark:text-gray-400">
            Showing <span className="font-semibold text-gray-900 dark:text-white">{filteredDoctors.length}</span> doctors
          </div>

          {/* Doctor Cards Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300"
              >
                {/* Doctor Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="text-5xl">{doctor.image}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                      {doctor.name}
                    </h3>
                    <p className="text-blue-600 dark:text-blue-400 font-medium text-sm">
                      {doctor.specialization}
                    </p>
                  </div>
                  {doctor.available && (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                      Available
                    </span>
                  )}
                </div>

                {/* Experience & Location */}
                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Award className="w-4 h-4" />
                    <span>{doctor.experience} years experience</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4" />
                    <span>{doctor.location}</span>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold text-gray-900 dark:text-white">{doctor.rating}</span>
                  </div>
                  <span className="text-sm text-gray-500">({doctor.reviews} reviews)</span>
                </div>

                {/* Expertise Tags */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Expertise:</p>
                  <div className="flex flex-wrap gap-2">
                    {doctor.expertise.map((exp, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded-full text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                      >
                        {exp}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Consultation Fee */}
                <div className="mb-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Consultation Fee</span>
                    <span className="font-bold text-gray-900 dark:text-white">₹{doctor.consultationFee}</span>
                  </div>
                </div>

                {/* Book Button */}
                <Link
                  href={`/login?redirect=book-doctor-${doctor.id}`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-95 transition-opacity"
                >
                  <Calendar className="w-4 h-4" />
                  Book Consultation
                </Link>
              </div>
            ))}
          </div>

          {/* No Results */}
          {filteredDoctors.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 mb-4">No doctors found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSpecialization('all');
                  setSelectedCity('all');
                }}
                className="text-blue-600 hover:underline font-medium"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white">
            <h2 className="text-2xl font-bold mb-3">Join Our Network of Doctors</h2>
            <p className="mb-6 opacity-90">
              Are you a neurologist or neurosurgeon? Join EnsemBrain and help patients with AI-assisted diagnostics.
            </p>
            <Link
              href="/doctor-portal"
              className="inline-block px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Register as Doctor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}