
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type Project = {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  technologies: string[] | null;
  image_url: string | null;
  live_url: string | null;
  github_url: string | null;
  featured: boolean;
};

const services = [
  {
    icon: 'CODE',
    title: 'Software Development',
    description: 'Custom software solutions designed around your business needs.',
  },
  {
    icon: 'APPS',
    title: 'Android Applications',
    description: 'Modern Android applications for businesses and individuals.',
  },
  {
    icon: '</>',
    title: 'Website Development',
    description: 'Professional, responsive and modern business websites.',
  },
];


const PROJECT_PHOTOS: Record<string, string> = {
  'hotel-reservation-website': 'photo-1611892440504-42a792e24d32',
  'modern-e-commerce-store': 'photo-1523275335684-37898b6baf30',
  'analytics-admin-dashboard': 'photo-1460925895917-afdab827c52f',
  'live-weather-dashboard': 'photo-1534088568595-a066f410bcda',
  'job-search-portal': 'photo-1521737711867-e3b97375f902',
  'inventory-management-system': 'photo-1586528116311-ad8dd3c8310d',
  'customer-relationship-manager': 'photo-1556761175-b413da4baf72',
  'fruit-mandi-khata': 'photo-1542838132-92c53300491e',
  'online-learning-platform': 'photo-1509062522246-3755977927d7',
  'expense-and-budget-tracker': 'photo-1554224155-6726b3ff858f',
  'fitness-activity-tracker': 'photo-1517836357463-d25dfeac3438',
  'food-delivery-app-ui': 'photo-1504674900247-0877df9cc836',
  'restaurant-website-and-menu': 'photo-1517248135467-4c7edcad34c4',
  'school-management-portal': 'photo-1503676260728-1c00da094a0b',
  'customer-support-chat-ui': 'photo-1521737711867-e3b97375f902',
  'hassnain-asad-portfolio': 'photo-1498050108023-c5249f4df085',
  'task-management-workspace': 'photo-1484480974693-6e0a7f3c8c6b',
  'travel-booking-experience': 'photo-1464822759023-fed622ff2c3b',
  'personal-blog-and-articles': 'photo-1499750310107-5fef28a66643',
  'real-estate-listings': 'photo-1600596542815-ffad4c1539a9'
};

const projectSlug = (title: string) =>
  title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const projectPhotoUrl = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectError, setProjectError] = useState('');

  useEffect(() => {
    async function loadProjects() {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setProjectError('Projects could not be loaded. Please try again later.');
      } else {
        setProjects(data || []);
      }

      setLoading(false);
    }

    loadProjects();
  }, []);

  return (
    <main>
      <nav className="navbar">
        <a href="#home" className="logo">HA<span>.</span></a>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#projects">Projects</a>
          <a href="#contact" className="nav-contact">Let's Talk -&gt;</a>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="availability">
            <span className="green-dot" />
            SOFTWARE & WEB DEVELOPER
          </div>

          <h1>
            Turning Ideas Into
            <br />
            <span>Digital Reality.</span>
          </h1>

          <p className="hero-description">
            Hi, I'm Hassnain Asad. I build modern websites,
            Android applications and digital solutions
            that help businesses grow.
          </p>

          <div className="hero-buttons">
            <a href="#projects" className="btn-primary">Explore My Work -&gt;</a>
            <a href="#contact" className="btn-secondary">Contact Me</a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{projects.length.toString().padStart(2, '0')}</strong>
              <small>Projects</small>
            </div>
            <div>
              <strong>03</strong>
              <small>Services</small>
            </div>
            <div>
              <strong>100%</strong>
              <small>Passion for Coding</small>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="code-card">
            <div className="code-top">
              <span>●</span><span>●</span><span>●</span>
              <small>developer.tsx</small>
            </div>
            <div className="code-body">
              <p><span className="code-purple">const</span> developer = {'{'}</p>
              <p>&nbsp; name: <span className="code-green">"Hassnain Asad"</span>,</p>
              <p>&nbsp; role: <span className="code-green">"Developer"</span>,</p>
              <p>&nbsp; skills: [</p>
              <p>&nbsp;&nbsp; <span className="code-yellow">"Web Development"</span>,</p>
              <p>&nbsp;&nbsp; <span className="code-yellow">"Android Apps"</span>,</p>
              <p>&nbsp;&nbsp; <span className="code-yellow">"Software"</span></p>
              <p>&nbsp; ],</p>
              <p>&nbsp; passion: <span className="code-green">true</span></p>
              <p>{'}'};</p>
              <div className="code-bottom">
                Building something amazing... <span>|</span>
              </div>
            </div>
          </div>
          <div className="visual-glow" />
        </div>
      </section>

      <section className="about section" id="about">
        <div className="section-label">01 / ABOUT ME</div>
        <h2>Creating technology<br />with <span>purpose.</span></h2>
        <p className="section-description">
          I'm a software and web developer passionate about creating
          useful digital products. My goal is to help individuals
          and businesses turn their ideas into reality through technology.
        </p>
        <div className="tech-list">
          {['React Native', 'Next.js', 'JavaScript', 'TypeScript', 'HTML & CSS', 'SQLite'].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>

      <section className="section services" id="services">
        <div className="section-label">02 / WHAT I DO</div>
        <h2>My <span>Services.</span></h2>
        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.title}>
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href="#contact">Discuss a project -&gt;</a>
            </article>
          ))}
        </div>
      </section>

      <section className="section projects" id="projects">
        <div className="section-label">03 / SELECTED WORK</div>
        <h2>Featured <span>Projects.</span></h2>

        {loading && (
          <p className="section-description">Loading projects...</p>
        )}

        {!loading && projectError && (
          <p className="section-description">{projectError}</p>
        )}

        {!loading && !projectError && projects.length === 0 && (
          <p className="section-description">
            No projects added yet. Projects added through the admin dashboard will appear here.
          </p>
        )}

        <div className="project-grid">
          {projects.map((project, index) => (
            <Link
              href={`/projects/${project.id}`}
              className="project-card"
              key={project.id}
            >
              <div className="project-preview">
                <span className="project-number">
                  {(index + 1).toString().padStart(2, '0')}
                </span>

                {(project.image_url || PROJECT_PHOTOS[projectSlug(project.title)]) ? (
                  <img
                    src={project.image_url || projectPhotoUrl(PROJECT_PHOTOS[projectSlug(project.title)] || PROJECT_PHOTOS["hassnain-asad-portfolio"])}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="preview-symbol">&lt;/&gt;</div>
                )}
              </div>

              <div className="project-info">
                <h3>{project.title}</h3>

                <p>{project.description}</p>

                <div className="tech-list">
                  {(project.technologies || []).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                <span className="mt-5 inline-block text-lime-400">
                  View Project -&gt;
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="contact section" id="contact">
        <div className="section-label">04 / GET IN TOUCH</div>
        <h2>Have an idea?<br /><span>Let's build it.</span></h2>
        <p>Have a project in mind? Let's discuss how we can make it happen.</p>
        <a
          href="https://wa.me/923346993001"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          Contact on WhatsApp -&gt;
        </a>
        <a href="mailto:hassnainasadrajpoot@gmail.com" className="email-link">
          hassnainasadrajpoot@gmail.com
        </a>
      </section>

      <footer className="footer">
        <a href="#home" className="logo">HA<span>.</span></a>
        <p>(c) 2026 Hassnain Asad. All rights reserved.</p>
        <a href="#home">Back to top ^</a>
      </footer>
    </main>
  );
}
