'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BrainCircuit, BookOpen, Brain, FileText, Video, Download, ExternalLink } from 'lucide-react';

export default function EducationalResources() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const resources = [
    {
      category: 'basics',
      title: 'Understanding Brain MRI Scans',
      description: 'Learn how MRI technology works and what doctors look for in brain scans.',
      type: 'article',
      icon: Brain,
      readTime: '5 min read',
      link: '#'
    },
    {
      category: 'tumors',
      title: 'What is a Glioma?',
      description: 'Comprehensive guide to gliomas: types, symptoms, diagnosis, and treatment options.',
      type: 'article',
      icon: FileText,
      readTime: '8 min read',
      link: 'https://www.mayoclinic.org/diseases-conditions/glioma/symptoms-causes/syc-20350251'
    },
    {
      category: 'tumors',
      title: 'Meningioma: The Benign Brain Tumor',
      description: 'Understanding meningiomas, the most common type of brain tumor in adults.',
      type: 'article',
      icon: FileText,
      readTime: '7 min read',
      link: 'https://www.mayoclinic.org/diseases-conditions/meningioma/symptoms-causes/syc-20355643'
    },
    {
      category: 'tumors',
      title: 'Pituitary Tumors Explained',
      description: 'How pituitary tumors affect hormones and what symptoms to watch for.',
      type: 'article',
      icon: FileText,
      readTime: '6 min read',
      link: 'https://www.mayoclinic.org/diseases-conditions/pituitary-tumors/symptoms-causes/syc-20350548'
    },
    {
      category: 'ai',
      title: 'How AI Detects Brain Tumors',
      description: 'Behind the scenes: Understanding deep learning models in medical imaging.',
      type: 'article',
      icon: Brain,
      readTime: '10 min read',
      link: '#'
    },
    {
      category: 'ai',
      title: 'What is Grad-CAM Visualization?',
      description: 'Learn how AI explains its predictions through heatmap visualizations.',
      type: 'article',
      icon: Brain,
      readTime: '6 min read',
      link: '#'
    },
    {
      category: 'prevention',
      title: 'Brain Health: Prevention Tips',
      description: 'Lifestyle changes and habits that may reduce brain tumor risk.',
      type: 'article',
      icon: BookOpen,
      readTime: '7 min read',
      link: '#'
    },
    {
      category: 'prevention',
      title: 'When to See a Neurologist',
      description: 'Recognizing symptoms that warrant immediate medical attention.',
      type: 'article',
      icon: BookOpen,
      readTime: '5 min read',
      link: '#'
    },
    {
      category: 'basics',
      title: 'Preparing for Your MRI Appointment',
      description: 'What to expect, how to prepare, and tips for a successful scan.',
      type: 'guide',
      icon: Download,
      readTime: '4 min read',
      link: '#'
    },
    {
      category: 'basics',
      title: 'Understanding Your AI Report',
      description: 'A patient\'s guide to reading and interpreting EnsemBrain reports.',
      type: 'guide',
      icon: Download,
      readTime: '8 min read',
      link: '#'
    }
  ];

  const categories = [
    { id: 'all', label: 'All Resources', count: resources.length },
    { id: 'basics', label: 'MRI Basics', count: resources.filter(r => r.category === 'basics').length },
    { id: 'tumors', label: 'Tumor Types', count: resources.filter(r => r.category === 'tumors').length },
    { id: 'ai', label: 'AI Technology', count: resources.filter(r => r.category === 'ai').length },
    { id: 'prevention', label: 'Prevention & Health', count: resources.filter(r => r.category === 'prevention').length }
  ];

  const filteredResources = selectedCategory === 'all' 
    ? resources 
    : resources.filter(r => r.category === selectedCategory);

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
            <Link href="/resources" className="text-blue-600 dark:text-blue-400 font-medium">
              Resources
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-900/20 mb-6">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Educational Resources
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Learn about brain health, tumors, AI technology, and how to make informed healthcare decisions.
            </p>
          </div>

          {/* Category Filter */}
          <div className="mb-10 flex flex-wrap justify-center gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-5 py-2.5 rounded-full font-medium transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                }`}
              >
                {cat.label} <span className="text-sm opacity-80">({cat.count})</span>
              </button>
            ))}
          </div>

          {/* Resources Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((resource, index) => {
              const Icon = resource.icon;
              return (
                <a
                  key={index}
                  href={resource.link}
                  target={resource.link.startsWith('http') ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  className="group bg-white/90 dark:bg-gray-800/50 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <ExternalLink className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                    {resource.title}
                  </h3>

                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 leading-relaxed">
                    {resource.description}
                  </p>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-500">{resource.readTime}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 capitalize">
                      {resource.type}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>

          {/* CTA Section */}
          <div className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 md:p-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-lg mb-6 opacity-90 max-w-2xl mx-auto">
              Upload your MRI scan today and get instant AI-powered analysis with expert doctor consultation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/login"
                className="px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                Start as Patient
              </Link>
              <Link
                href="/doctor-portal"
                className="px-6 py-3 border-2 border-white text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
              >
                Join as Doctor
              </Link>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-6 text-center">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>Disclaimer:</strong> Educational content is for informational purposes only and should not replace professional medical advice. 
              Always consult qualified healthcare providers for diagnosis and treatment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}