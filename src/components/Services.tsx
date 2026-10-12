'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import api, { getAssetUrl } from '../lib/api';
import TypewriterText from './TypewriterText';

const defaultServices = [
  {
    number: '01.',
    category: 'FULL-STACK DEVELOPMENT',
    title: 'Custom Web Applications & Next.js Systems',
    tags: ['Next.js 14 App Router', 'React 18', 'TypeScript', 'Tailwind CSS', 'TanStack Query'],
    overview: 'Scalable, high-performance web applications built from scratch with Next.js 14 App Router, Server & Client Component optimization, sub-second hydration, and reactive state engines.',
    points: [
      { bold: 'Enterprise Architectures:', text: 'Modular, production-grade codebases built with TypeScript and clean state separation.' },
      { bold: 'Hybrid SSR/SSG:', text: 'Sub-second page loads, automated SEO optimization, and 99+ Lighthouse performance scores.' },
      { bold: 'Payment Pipelines:', text: 'End-to-end checkout integrations with Stripe & SSLCommerz with idempotent webhook handling.' }
    ],
    image: 'https://res.cloudinary.com/shamcloud/image/upload/v1786214532/samim_portfolio/cbfuaw7qewh04w544y3u.png'
  },
  {
    number: '02.',
    category: 'BACKEND ARCHITECTURE',
    title: 'High-Throughput REST APIs & Database Engineering',
    tags: ['Node.js & Express', 'PostgreSQL', 'Prisma ORM', 'JWT PIN Auth', 'Redis Caching', 'Microservices'],
    overview: 'Robust, distributed backend microservices and RESTful APIs engineered with Node.js, Express, and PostgreSQL/Prisma for ultra-low latency and maximum data integrity.',
    points: [
      { bold: 'Relational Modeling:', text: 'Normalized PostgreSQL schemas, indexed queries, connection pooling, and sub-10ms query execution.' },
      { bold: 'Cryptographic Security:', text: 'Multi-factor PIN/JWT auth, Resend OTP email verification, and granular Role-Based Access Control (RBAC).' },
      { bold: 'Business Logic Engines:', text: 'Automated fare calculation, transaction settlement, and idempotent background queue workers.' }
    ],
    image: 'https://res.cloudinary.com/shamcloud/image/upload/v1786214815/samim_portfolio/wuh8d7sfxzojq1tux54a.png'
  },
  {
    number: '03.',
    category: 'AI & AUTOMATION',
    title: 'Autonomous Multi-Agents & LLM Pipeline Integration',
    tags: ['Claude 3.5 Sonnet', 'OpenAI API', 'Prompt Blueprints', 'Autonomous Agents', 'LangChain', 'Vector Search'],
    overview: 'End-to-end integration of LLM systems, prompt engineering frameworks, and autonomous multi-agent task routing pipelines into real-world business applications.',
    points: [
      { bold: 'Deterministic Prompting:', text: 'Structured JSON validation, schema enforcement, and zero-shot/few-shot blueprint design.' },
      { bold: 'Subagent Workflows:', text: 'Multi-agent orchestration, tool calling, hallucination guardrails, and automated developer pipelines.' },
      { bold: 'Productivity Optimization:', text: 'AI-assisted coding workflows that cut development and delivery timelines by over 60%.' }
    ],
    image: 'https://res.cloudinary.com/shamcloud/image/upload/v1786224577/samim_portfolio/ckia9nv9uxrksaraeqh0.jpg'
  },
  {
    number: '04.',
    category: 'DATA SCIENCE & ML',
    title: 'Applied Machine Learning & Predictive Analytics',
    tags: ['Python', 'Scikit-Learn', 'XGBoost', 'SMOTE Balancing', 'FastAPI', 'Pandas & NumPy'],
    overview: 'Statistical modeling, class balancing on imbalanced datasets, and high-accuracy classification algorithms packaged into lightweight inference microservices.',
    points: [
      { bold: 'Ensemble Modeling:', text: 'Random Forest, Gradient Boosting & XGBoost benchmarking for high precision and F1-scores.' },
      { bold: 'Dataset Balancing:', text: 'SMOTE preprocessing on real-world opinion datasets (84.4% classification accuracy).' },
      { bold: 'Inference Microservices:', text: 'Lightweight, scalable FastAPI endpoints ready for immediate production consumption.' }
    ],
    image: 'https://res.cloudinary.com/shamcloud/image/upload/v1786223924/samim_portfolio/fdcuvj4rxixdaztwz7xk.jpg'
  },
  {
    number: '05.',
    category: 'CURRICULUM ARCHITECTURE',
    title: 'Technical Curriculum Development & AI Course Creation',
    tags: ['Udemy Publishing', 'Claude 3.5', 'HeyGen AI', 'Gamma Presentations', '12+ Masterclasses'],
    overview: 'End-to-end technical learning ecosystem architecture — creating, scripting, producing, and publishing high-retention technical courses on global platforms.',
    points: [
      { bold: '12+ Published Courses:', text: 'Authored technical masterclasses on Udemy educating international developers on AI and full-stack.' },
      { bold: 'Synthetic Media Workflows:', text: 'Leveraging HeyGen AI avatars and Gamma automated slide generation for high-engagement video production.' },
      { bold: 'Code Walkthroughs:', text: 'Crystal-clear hands-on repositories, architectural blueprints, and interactive project-based assignments.' }
    ],
    image: 'https://res.cloudinary.com/shamcloud/image/upload/v1786224445/samim_portfolio/j3xv4flnnw5xjb8sjimx.jpg'
  }
];

export default function Services() {
  const [activeTabIndex, setActiveTabIndex] = useState(0);

  // TanStack Query for dynamic services
  const { data: serverServices } = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      try {
        const res = await api.get('/services');
        if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          return res.data.data;
        }
      } catch (e) {
        // Fallback
      }
      return null;
    },
    initialData: defaultServices,
  });

  const displayedServices = serverServices && serverServices.length > 0 ? serverServices : defaultServices;
  const activeService = displayedServices[activeTabIndex] || displayedServices[0];

  const tagsArray = Array.isArray(activeService.tags)
    ? activeService.tags
    : (typeof activeService.tags === 'string'
      ? activeService.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
      : []);

  return (
    <section className="ref-services-section" id="services">
      {/* Section Top Header */}
      <div className="ref-services-header">
        <div className="ref-header-left">
          <span className="ref-eyebrow-dash">— My Specialization</span>
          <h2 className="ref-services-title">
            <TypewriterText
              text="Services I Provide"
              highlightWord="Services"
              highlightClass="ref-title-accent"
              sparkle="✦"
            />
          </h2>
        </div>

        <div className="ref-header-right">
          <p className="ref-services-subtitle">
            Delivering resilient, production-ready architectures, autonomous AI pipelines, and high-throughput backend systems tailored for scalable mission-critical platforms.
          </p>
        </div>
      </div>

      {/* Framer Inspired Interactive Tabs Card Component */}
      <div className="framer-tabs-card-container">
        {/* Left Column: Interactive Vertical Tabs Navigation */}
        <div className="framer-tabs-nav-column">
          {displayedServices.map((service: any, index: number) => {
            const isActive = activeTabIndex === index;
            const serviceNum = service.number?.includes('.') ? service.number : `0${index + 1}.`;

            return (
              <div
                key={service.id || index}
                className={`framer-tab-item ${isActive ? 'framer-tab-active' : ''}`}
                onClick={() => setActiveTabIndex(index)}
              >
                {/* Active Indicator Bar / Background Pill */}
                {isActive && (
                  <motion.div
                    layoutId="framer-tab-active-indicator"
                    className="framer-tab-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}

                <div className="framer-tab-item-content">
                  <div className="framer-tab-top-row">
                    <span className="framer-tab-number">{serviceNum}</span>
                    {service.category && (
                      <span className="framer-tab-category">{service.category}</span>
                    )}
                  </div>
                  <h3 className="framer-tab-title">{service.title}</h3>
                  {isActive && service.overview && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className="framer-tab-desc"
                    >
                      {service.overview}
                    </motion.p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Synchronized Dynamic Visual Showcase */}
        <div className="framer-tabs-visual-column">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTabIndex}
              className="framer-visual-frame"
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Media Image Viewport */}
              <div className="framer-visual-media-wrap">
                <img
                  src={getAssetUrl(activeService.imageUrl || activeService.image)}
                  alt={activeService.title}
                  className="framer-visual-img"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/dark_villain_frames_24fps_high_quality/frame_0001.jpg';
                  }}
                />
                <div className="framer-visual-overlay-gradient"></div>

                {/* Floating Architectural Badge */}
                <div className="framer-visual-badge">
                  <span className="framer-badge-pulse"></span>
                  <span>PRODUCTION SPECIFICATION ✦</span>
                </div>
              </div>

              {/* Visual Card Bottom Info & Chips */}
              <div className="framer-visual-details">
                <div className="framer-visual-heading-row">
                  <div>
                    <span className="framer-visual-eyebrow">{activeService.category}</span>
                    <h4 className="framer-visual-title">{activeService.title}</h4>
                  </div>
                  <Link href="/#contact" className="framer-hire-btn">
                    <span>Deploy Solution</span>
                    <span className="sparkle">✦</span>
                  </Link>
                </div>

                {/* Capability Points */}
                {activeService.points && Array.isArray(activeService.points) && activeService.points.length > 0 && (
                  <div className="framer-visual-points-list">
                    {activeService.points.map((p: any, i: number) => {
                      const boldPart = typeof p === 'object' && p?.bold ? p.bold : '';
                      const textPart = typeof p === 'object' ? (p?.text || '') : p;
                      return (
                        <div className="framer-point-item" key={i}>
                          <span className="framer-point-icon">✦</span>
                          <span>
                            {boldPart && <strong>{boldPart} </strong>}
                            {textPart}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Technology Capability Tags */}
                {tagsArray.length > 0 && (
                  <div className="framer-visual-tags-row">
                    {tagsArray.map((tag: string, i: number) => (
                      <span className="framer-tech-tag" key={i}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Action Pill Button */}
      <div className="ref-services-bottom-row">
        <Link
          href="/services"
          className="ref-view-all-pill-btn"
        >
          <span>View Full Services Catalog</span>
          <div className="ref-pill-arrow-circle">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </div>
        </Link>
      </div>
    </section>
  );
}
