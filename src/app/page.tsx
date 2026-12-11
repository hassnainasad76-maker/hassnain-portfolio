
'use client';

import { useEffect, useState } from 'react';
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
              <span>*</span><span>*</span><span>*</span>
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
                Building something amazing... <span>*</span>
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
            <article className="project-card" key={project.id}>
              <div className="project-preview">
                <span className="project-number">
                  {(index + 1).toString().padStart(2, '0')}
                </span>

                {project.image_url ? (
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="preview-symbol">
                    {project.title.toLowerCase().includes('khata') ? '*ˆ' : '</>'}
                  </div>
                )}

                {project.featured && (
                  <span className="project-status">Featured</span>
                )}
              </div>

              <div className="project-info">
                <span className="project-category">
                  {project.category || 'Project'}
                </span>

                <h3>{project.title}</h3>

                <p>{project.description}</p>

                <div className="tech-list">
                  {(project.technologies || []).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

                {(project.live_url || project.github_url) && (
                  <div className="mt-5 flex flex-wrap gap-4">
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Live Website -&gt;
                      </a>
                    )}

                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        GitHub -&gt;
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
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
        <a href="#home">Back to top ^`</a>
      </footer>
    </main>
  );
}

