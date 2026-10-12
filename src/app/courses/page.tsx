'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import api, { getAssetUrl } from '../../lib/api';
import { INITIAL_COURSES, CourseItem } from '../../lib/initialData';

export default function CoursesPage() {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'students' | 'newest' | 'az'>('rating');
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 4;

  // TanStack Query for dynamic courses directly from PostgreSQL backend
  // Uses INITIAL_COURSES so cards appear immediately with 0ms delay
  const { data: courses = INITIAL_COURSES, isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      try {
        const res = await api.get('/courses');
        if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('cached_courses', JSON.stringify(res.data.data));
            } catch (_) {}
          }
          return res.data.data;
        }
      } catch (err) {
        console.warn('Live API delay, relying on cached courses:', err);
      }
      return INITIAL_COURSES;
    },
    initialData: INITIAL_COURSES,
    staleTime: 1000 * 60 * 5,
    retry: 2,
    retryDelay: 2500,
  });

  const categories = ['ALL', 'PROMPT ENGINEERING', 'AI AGENTS', 'PYTHON & ML', 'CAREER & NEGOTIATION'];

  const getCategoryCount = (cat: string) => {
    if (cat === 'ALL') return courses.length;
    return courses.filter((c: any) => {
      const text = `${c.title || ''} ${c.description || ''} ${(c.topics || []).join(' ')}`.toUpperCase();
      if (cat === 'PROMPT ENGINEERING') return text.includes('CLAUDE') || text.includes('PROMPT');
      if (cat === 'AI AGENTS') return text.includes('AGENT');
      if (cat === 'PYTHON & ML') return text.includes('PYTHON') || text.includes('PYTORCH');
      if (cat === 'CAREER & NEGOTIATION') return text.includes('NEGOTIATION') || text.includes('SALARY') || text.includes('IMMIGRANT');
      return text.includes(cat);
    }).length;
  };

  // Filter, Search, and Sort Pipeline
  const processedCourses = useMemo(() => {
    let list = [...courses];

    // 1. Category Filter
    if (selectedCategory !== 'ALL') {
      list = list.filter((c: any) => {
        const text = `${c.title || ''} ${c.description || ''} ${(c.topics || []).join(' ')}`.toUpperCase();
        if (selectedCategory === 'PROMPT ENGINEERING') return text.includes('CLAUDE') || text.includes('PROMPT');
        if (selectedCategory === 'AI AGENTS') return text.includes('AGENT');
        if (selectedCategory === 'PYTHON & ML') return text.includes('PYTHON') || text.includes('PYTORCH');
        if (selectedCategory === 'CAREER & NEGOTIATION') return text.includes('NEGOTIATION') || text.includes('SALARY') || text.includes('IMMIGRANT');
        return text.includes(selectedCategory);
      });
    }

    // 2. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((c: any) => {
        const titleMatch = (c.title || '').toLowerCase().includes(q);
        const descMatch = (c.description || '').toLowerCase().includes(q);
        const platMatch = (c.platform || '').toLowerCase().includes(q);
        const topicMatch = Array.isArray(c.topics)
          ? c.topics.some((t: string) => t.toLowerCase().includes(q))
          : false;

        return titleMatch || descMatch || platMatch || topicMatch;
      });
    }

    // 3. Sorting
    if (sortBy === 'rating') {
      list.sort((a: any, b: any) => (b.rating || 4.9) - (a.rating || 4.9));
    } else if (sortBy === 'students') {
      list.sort((a: any, b: any) => (b.studentsCount || 0) - (a.studentsCount || 0));
    } else if (sortBy === 'newest') {
      list.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });
    } else if (sortBy === 'az') {
      list.sort((a: any, b: any) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [courses, selectedCategory, searchQuery, sortBy]);

  // Pagination Slice
  const totalPages = Math.max(1, Math.ceil(processedCourses.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedCourses = processedCourses.slice((validPage - 1) * pageSize, validPage * pageSize);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="services-page-container">
      {/* Top Floating Glass Navigation */}
      <header className="services-page-nav">
        <Link href="/" className="services-back-link">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          <span>Back to Portfolio</span>
        </Link>

        <div className="services-nav-badge">
          <span className="badge-ping"></span>
          <span>UDEMY CURRICULUM CATALOG</span>
        </div>

        <Link href="/#contact" className="services-nav-cta">
          <span>Get in Touch</span>
          <span className="sparkle">✦</span>
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="services-page-main">
        {/* Hero Header */}
        <section className="services-hero-section">
          <span className="services-hero-eyebrow">— EDUCATIONAL ARCHITECTURES &amp; UDEMY MASTERCLASSES</span>
          <h1 className="services-hero-title">
            Technical Courses &amp; <span className="title-highlight">AI Masterclasses</span>
          </h1>
          <p className="services-hero-desc">
            Production-grade learning programs educating developers globally on autonomous agent design, structured prompt engineering, full-stack Next.js systems, and synthetic media workflows.
          </p>

          {/* Luxury Filter & Search Controls Bar */}
          <div className="archive-controls-bar">
            {/* Search Input and Sort Select Row */}
            <div className="archive-search-sort-row">
              <div className="archive-search-wrapper">
                <svg
                  className="archive-search-icon"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  type="text"
                  className="archive-search-input"
                  placeholder="Search masterclasses, topics, or technologies..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="archive-search-clear"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    title="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="archive-sort-group">
                <span className="archive-sort-label">Sort:</span>
                <select
                  className="archive-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                >
                  <option value="rating">Highest Rated</option>
                  <option value="students">Most Students</option>
                  <option value="newest">Newest First</option>
                  <option value="az">Alphabetical (A - Z)</option>
                </select>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="services-category-bar">
              {categories.map((cat) => {
                const count = getCategoryCount(cat);
                return (
                  <button
                    type="button"
                    key={cat}
                    className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => handleCategorySelect(cat)}
                  >
                    <span>{cat}</span>
                    {count > 0 && <span style={{ opacity: 0.7, fontSize: '10px', marginLeft: '4px' }}>({count})</span>}
                  </button>
                );
              })}
            </div>

            {/* Results Count & Query Status */}
            <div className="archive-results-info">
              Showing {paginatedCourses.length} of {processedCourses.length} masterclasses
              {searchQuery && ` matching "${searchQuery}"`}
            </div>
          </div>
        </section>

        {/* Split Courses Catalog List (Left: Info | Right: Picture Div) */}
        <section className="course-catalog-list-wrap">
          {paginatedCourses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(245, 238, 234, 0.7)' }}>
              <p style={{ fontSize: '1.2rem', marginBottom: '10px' }}>No courses match your search or filter.</p>
              <button
                type="button"
                className="category-pill active"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {paginatedCourses.map((course: any, index: number) => {
                const itemIndex = (validPage - 1) * pageSize + index + 1;
                const numStr = course.number || (itemIndex < 10 ? `0${itemIndex}.` : `${itemIndex}.`);
                const ratingVal = course.rating || 4.9;
                const studentsCountStr = course.studentsCount ? `${course.studentsCount}+ STUDENTS` : (course.students || '1500+ STUDENTS');
                const ratingText = `★ ${ratingVal} (${studentsCountStr})`;
                const platformLabel = (course.platform || 'UDEMY').toUpperCase();
                const courseImg = getAssetUrl(course.bannerUrl || course.image || course.imageUrl, '/dark_villain_frames_24fps_high_quality/frame_0001.jpg');
                const courseUrl = course.courseUrl || course.liveUrl || 'https://www.udemy.com';

                return (
                  <motion.div
                    layout
                    key={course.id || index}
                    className="course-split-catalog-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {/* Left Column: Course Details & Action Buttons */}
                    <div className="course-split-left-content">
                      {/* Top Row: Number + Category & Rating */}
                      <div className="course-split-top-row">
                        <span className="course-split-number">{numStr}</span>
                        <div className="course-split-heading-group">
                          <span className="course-split-eyebrow">
                            {platformLabel} • {ratingText}
                          </span>
                          <h2 className="course-split-title">{course.title}</h2>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="course-split-desc">{course.description}</p>

                      {/* Bottom Row: Metrics Chips on Left | Access Button on Right */}
                      <div className="course-split-footer-row">
                        <div className="course-split-metrics-group">
                          <span className="metrics-eyebrow-label">COURSE METRICS:</span>
                          <div className="metrics-chips-stack">
                            <span className="metric-chip-pill">★ {ratingVal} Rating</span>
                            <span className="metric-chip-pill">✓ Certificate of Completion</span>
                            <span className="metric-chip-pill">✓ Hands-on Code Repos</span>
                          </div>
                        </div>

                        <a
                          href={courseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="course-split-access-btn"
                        >
                          <span>ACCESS ON UDEMY</span>
                          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="7" y1="17" x2="17" y2="7"></line>
                            <polyline points="7 7 17 7 17 17"></polyline>
                          </svg>
                        </a>
                      </div>
                    </div>

                    {/* Right Column: Picture Div */}
                    <div className="course-split-right-media">
                      <div className="course-media-viewport">
                        <img
                          src={courseImg}
                          alt={course.title}
                          className="course-media-img"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/dark_villain_frames_24fps_high_quality/frame_0001.jpg';
                          }}
                        />
                        <div className="course-media-overlay">
                          <span className="course-media-badge">PRO CURRICULUM ✦</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </section>

        {/* Luxury Pagination Controls */}
        {totalPages > 1 && (
          <div className="archive-pagination-wrap">
            <button
              type="button"
              className="archive-page-btn"
              disabled={validPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous Page"
            >
              ← Prev
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const pNum = i + 1;
              return (
                <button
                  key={pNum}
                  type="button"
                  className={`archive-page-btn ${validPage === pNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pNum)}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              type="button"
              className="archive-page-btn"
              disabled={validPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next Page"
            >
              Next →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
