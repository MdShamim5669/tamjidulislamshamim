'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import api, { getAssetUrl } from '../lib/api';
import { INITIAL_PROJECTS } from '../lib/initialData';
import ProjectDetailsModal from './ProjectDetailsModal';
import TypewriterText from './TypewriterText';

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [activeDot, setActiveDot] = useState(0);

  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);
  const hasMoved = useRef(false);

  // TanStack Query for dynamic projects directly from PostgreSQL backend
  // Uses INITIAL_PROJECTS so cards display instantly without any cold-start delay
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
        console.warn('Backend waking up, relying on resilient cache:', err);
      }
      return INITIAL_PROJECTS;
    },
    initialData: INITIAL_PROJECTS,
    staleTime: 1000 * 60 * 5,
    retry: 2,
    retryDelay: 2500,
  });

  const totalDots = Math.max(1, projects.length - 1);

  // Real-time Horizontal Parallax Offset & Dot Tracking
  const handleScroll = () => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 0) {
      setActiveDot(0);
    } else {
      const ratio = scrollLeft / maxScroll;
      const idx = Math.min(totalDots - 1, Math.round(ratio * (totalDots - 1)));
      setActiveDot(idx);
    }

    // Differential parallax: calculate offset for each card relative to viewport center
    const containerRect = sliderRef.current.getBoundingClientRect();
    const cards = sliderRef.current.querySelectorAll<HTMLElement>('.ref-carousel-card');
    cards.forEach((card) => {
      const cardRect = card.getBoundingClientRect();
      const centerDelta = (cardRect.left + cardRect.width / 2) - (containerRect.left + containerRect.width / 2);
      const parallaxVal = Math.max(-30, Math.min(30, (centerDelta / containerRect.width) * 45));
      card.style.setProperty('--parallax-x', `${parallaxVal}px`);
    });
  };

  // Smooth Horizontal Wheel Navigation (without increasing section height)
  const handleWheel = (e: React.WheelEvent) => {
    if (sliderRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX) * 0.5) {
      sliderRef.current.scrollLeft += e.deltaY * 0.85;
    }
  };

  const scrollToDot = (dotIndex: number) => {
    if (!sliderRef.current) return;
    const { scrollWidth, clientWidth } = sliderRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll <= 0) return;
    const targetScroll = (dotIndex / (totalDots - 1)) * maxScroll;
    sliderRef.current.scrollTo({
      left: targetScroll,
      behavior: 'smooth'
    });
    setActiveDot(dotIndex);
  };

  // Trigger initial parallax layout
  useEffect(() => {
    handleScroll();
  }, [projects]);

  // Mouse Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!sliderRef.current) return;
    isDragging.current = true;
    hasMoved.current = false;
    startX.current = e.pageX - sliderRef.current.offsetLeft;
    scrollLeftStart.current = sliderRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !sliderRef.current) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    if (Math.abs(walk) > 6) {
      hasMoved.current = true;
    }
    sliderRef.current.scrollLeft = scrollLeftStart.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDragging.current = false;
  };

  return (
    <>
      <section className="ref-recent-projects-section" id="projects">
        {/* Section Top Header (Matches Screenshot) */}
        <div className="ref-projects-header">
          <div className="ref-header-left">
            <h2 className="ref-projects-main-title">
              <TypewriterText
                text="RECENT PROJECT"
                highlightWord="PROJECT"
                highlightClass="ref-title-accent"
                sparkle="✦"
              />
            </h2>
          </div>

          <div className="ref-header-right">
            <Link href="/projects" className="ref-all-projects-top-btn">
              <span>All Projects</span>
              <div className="ref-pill-arrow-circle">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </div>
            </Link>
          </div>
        </div>

        {/* Drag / Swipe Carousel Track (Matches Screenshot Dimensions) */}
        <div
          className="ref-slider-track-container"
          ref={sliderRef}
          onScroll={handleScroll}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
        >
          <div className="ref-slider-inner-row">
            {projects.map((project: any, index: number) => {
              const numStr = project.number || `0${index + 1}`;
              const imageUrl = getAssetUrl(project.imageUrl || project.image);

              return (
                <div
                  className="ref-carousel-card"
                  key={project.id || index}
                  onClick={() => {
                    if (!hasMoved.current) {
                      setSelectedProject(project);
                    }
                  }}
                >
                  {/* Panoramic Image Window (Matches Screenshot) */}
                  <div className="ref-clean-image-viewport">
                    <img
                      src={imageUrl}
                      alt={project.title}
                      className="ref-clean-thumb-img"
                      draggable={false}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/dark_villain_frames_24fps_high_quality/frame_0001.jpg';
                      }}
                    />
                    <div className="ref-clean-img-overlay">
                      <span className="ref-clean-hover-badge">VIEW ARCHITECTURE ✦</span>
                    </div>
                  </div>

                  {/* Bottom Details Row */}
                  <div className="ref-clean-bottom-row">
                    <div className="ref-clean-text-stack">
                      <h3 className="ref-clean-project-title">{project.title}</h3>
                      <p className="ref-clean-project-sub">{project.subtitle}</p>
                      <span className="ref-clean-project-cat">{project.category}</span>
                    </div>

                    <div
                      className="ref-clean-number-action"
                      title="Open Project Details"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProject(project);
                      }}
                    >
                      <span className="ref-clean-num-text">{numStr}</span>
                      <span className="ref-clean-arrow-icon">→</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Center Pagination Dots */}
        {totalDots > 1 && (
          <div className="ref-projects-pagination">
            {Array.from({ length: totalDots }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`ref-page-dot ${activeDot === idx ? 'active' : ''}`}
                onClick={() => scrollToDot(idx)}
                aria-label={`Slide to project ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Project Details Pop-Up Modal */}
      <ProjectDetailsModal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        project={selectedProject}
      />
    </>
  );
}
