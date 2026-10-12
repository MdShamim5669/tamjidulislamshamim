'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import api, { getAssetUrl } from '../../lib/api';
import { INITIAL_PROJECTS, ProjectItem } from '../../lib/initialData';
import ProjectDetailsModal from '../../components/ProjectDetailsModal';

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'featured' | 'az'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);

  const pageSize = 6;

  // TanStack Query for dynamic projects with instant fallback cache
  const { data: projects = INITIAL_PROJECTS, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      try {
        const res = await api.get('/projects');
        if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          if (typeof window !== 'undefined') {
            try {
              localStorage.setItem('cached_projects', JSON.stringify(res.data.data));
            } catch (_) {}
          }
          return res.data.data;
        }
      } catch (err) {
        console.warn('Live API delay, relying on cached projects:', err);
      }
      return INITIAL_PROJECTS;
    },
    initialData: INITIAL_PROJECTS,
    staleTime: 1000 * 60 * 5,
    retry: 2,
    retryDelay: 2500,
  });

  const categories = ['ALL', 'FULL-STACK WEB', 'BACKEND & APIS', 'AI & MACHINE LEARNING', 'AUTONOMOUS AI'];

  const getCategoryCount = (cat: string) => {
    if (cat === 'ALL') return projects.length;
    return projects.filter((p: any) => {
      const c = (p.category || '').toUpperCase();
      return c.includes(cat) || cat.includes(c);
    }).length;
  };

  // Filter, Search, and Sort Pipeline
  const processedProjects = useMemo(() => {
    let list = [...projects];

    // 1. Category Filter
    if (selectedCategory !== 'ALL') {
      list = list.filter((p: any) => {
        const cat = (p.category || '').toUpperCase();
        return cat.includes(selectedCategory) || selectedCategory.includes(cat);
      });
    }

    // 2. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p: any) => {
        const titleMatch = (p.title || '').toLowerCase().includes(q);
        const descMatch = (p.description || '').toLowerCase().includes(q);
        const subMatch = (p.subtitle || '').toLowerCase().includes(q);
        const catMatch = (p.category || '').toLowerCase().includes(q);
        const techMatch = Array.isArray(p.techStack)
          ? p.techStack.some((t: string) => t.toLowerCase().includes(q))
          : false;

        return titleMatch || descMatch || subMatch || catMatch || techMatch;
      });
    }

    // 3. Sorting
    if (sortBy === 'newest') {
      list.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });
    } else if (sortBy === 'featured') {
      list.sort((a: any, b: any) => {
        if (a.featured === b.featured) return 0;
        return a.featured ? -1 : 1;
      });
    } else if (sortBy === 'az') {
      list.sort((a: any, b: any) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [projects, selectedCategory, searchQuery, sortBy]);

  // Pagination Slice
  const totalPages = Math.max(1, Math.ceil(processedProjects.length / pageSize));
  const validPage = Math.min(currentPage, totalPages);
  const paginatedProjects = processedProjects.slice((validPage - 1) * pageSize, validPage * pageSize);

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="projects-archive-page">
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
          <span>PROJECT ARCHIVES • 2026 REPOSITORY</span>
        </div>

        <Link href="/#contact" className="services-nav-cta">
          <span>Hire for Project</span>
          <span className="sparkle">✦</span>
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="projects-archive-main">
        {/* Page Hero Header */}
        <section className="services-hero-section">
          <span className="services-hero-eyebrow">— COMPLETE PRODUCTION REPOSITORY</span>
          <h1 className="services-hero-title">
            Engineered Systems &amp; <span className="title-highlight">Live Deployments</span>
          </h1>
          <p className="services-hero-desc">
            Explore verified full-stack applications, distributed backend microservices, and applied AI pipelines built with production-first engineering standards.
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
                  placeholder="Search by title, technology, or keywords..."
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
                  <option value="newest">Newest First</option>
                  <option value="featured">Featured First</option>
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
              Showing {paginatedProjects.length} of {processedProjects.length} projects
              {searchQuery && ` matching "${searchQuery}"`}
            </div>
          </div>
        </section>

        {/* 3 Projects Per Row Grid */}
        <section className="projects-grid-3col">
          {paginatedProjects.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', color: 'rgba(241, 245, 249, 0.6)' }}>
              <p style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No projects match your search or filter.</p>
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
              {paginatedProjects.map((project: any, index: number) => {
                const numStr = project.number || ((validPage - 1) * pageSize + index + 1 < 10 ? `0${(validPage - 1) * pageSize + index + 1}` : `${(validPage - 1) * pageSize + index + 1}`);
                const imageUrl = getAssetUrl(project.imageUrl || project.image);
                
                const techList: string[] = Array.isArray(project.techStack)
                  ? project.techStack
                  : (typeof project.techStack === 'string' ? project.techStack.split(',').map((s: string) => s.trim()).filter(Boolean) : []);

                return (
                  <motion.div
                    layout
                    key={project.id || index}
                    className="project-archive-card"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => setSelectedProject(project)}
                  >
                    {/* Top Image Box */}
                    <div className="project-card-image-box">
                      <img
                        src={imageUrl}
                        alt={project.title}
                        className="project-card-thumb"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/dark_villain_frames_24fps_high_quality/frame_0001.jpg';
                        }}
                      />

                      {/* Floating Top Badges */}
                      <div className="project-card-top-badges">
                        <span className="project-category-tag">{project.category || 'Full-Stack Web'}</span>
                        <span className="project-index-pill">{numStr}</span>
                      </div>

                      {/* Hover Overlay */}
                      <div className="project-hover-overlay">
                        <span className="project-hover-cta">INSPECT ARCHITECTURE ✦</span>
                      </div>
                    </div>

                    {/* Card Body Details */}
                    <div className="project-card-body">
                      <h3 className="project-card-title" title={project.title}>
                        {project.title}
                      </h3>
                      <p className="project-card-desc">
                        {project.description || project.subtitle || 'Production-grade full stack system architecture and engineering deployment.'}
                      </p>

                      {/* Tech Stack Pills */}
                      {techList.length > 0 && (
                        <div className="project-tech-badges">
                          {techList.slice(0, 4).map((tech, tIdx) => (
                            <span key={tIdx} className="project-tech-pill">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Card Footer Row */}
                      <div className="project-card-footer">
                        <span className="project-footer-explore">
                          <span>Case Study &amp; Demo</span>
                          <span className="project-footer-arrow">→</span>
                        </span>
                        <span className="project-footer-number">{numStr}</span>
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

        {/* Bottom CTA Banner */}
        <section className="services-cta-banner" style={{ marginTop: '80px' }}>
          <div className="cta-banner-glow"></div>
          <div className="cta-banner-inner">
            <span className="cta-banner-badge">HAVE A CUSTOM SYSTEM IN MIND? ✦</span>
            <h2 className="cta-banner-title">Let's Build Your Production Roadmap</h2>
            <p className="cta-banner-desc">
              Available for end-to-end full-stack architectures, API design, and multi-agent AI system integrations.
            </p>
            <div className="cta-banner-btn-group">
              <Link href="/#contact" className="cta-primary-btn">
                <span>Discuss Project Architecture</span>
                <span className="sparkle">✦</span>
              </Link>
              <Link href="/" className="cta-secondary-btn">
                <span>Back to Homepage</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Project Details Pop-Up Modal */}
      <ProjectDetailsModal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        project={selectedProject}
      />
    </div>
  );
}
