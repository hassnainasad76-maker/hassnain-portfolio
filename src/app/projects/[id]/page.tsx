
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type Project = {
  id: string;
  title: string;
  description: string | null;
  technologies: string[] | null;
  image_url: string | null;
  image_urls: string[] | null;
  live_url: string | null;
  github_url: string | null;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function ProjectDetails() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProject() {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', params.id)
        .single();

      if (error) {
        setError('Project could not be found.');
      } else {
        setProject(data as Project);
      }

      setLoading(false);
    }

    if (params.id) loadProject();
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080b09] p-10 text-white">
        Loading project...
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="min-h-screen bg-[#080b09] p-10 text-white">
        <p>{error || 'Project not found.'}</p>
        <Link href="/" className="mt-5 inline-block text-lime-400">
          Back to Portfolio
        </Link>
      </main>
    );
  }

  const images = Array.from(
    new Set(
      [...(project.image_urls || []), project.image_url || ''].filter(Boolean)
    )
  );

  const demoUrl = `/demos/${slugify(project.title)}`;

  return (
    <main className="min-h-screen bg-[#080b09] px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <Link href="/#projects" className="text-lime-400 hover:underline">
          ← Back to Projects
        </Link>

        <header className="mb-10 mt-10">
          <p className="text-sm font-bold uppercase tracking-widest text-lime-400">
            Project Details
          </p>
          <h1 className="mt-4 text-4xl font-bold md:text-6xl">
            {project.title}
          </h1>
          {project.description && (
            <p className="mt-5 max-w-3xl leading-8 text-gray-300">
              {project.description}
            </p>
          )}
        </header>

        <section className="mb-12">
          <h2 className="mb-5 text-2xl font-bold">Project Gallery</h2>

          {images.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {images.map((image, index) => (
                <a
                  href={image}
                  target="_blank"
                  rel="noopener noreferrer"
                  key={`${image}-${index}`}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#101713]"
                >
                  <img
                    src={image}
                    alt={`${project.title} screenshot ${index + 1}`}
                    className="h-64 w-full object-cover transition duration-300 hover:scale-105"
                  />
                </a>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#101713] p-10 text-center text-gray-400">
              Project pictures will appear here soon.
            </div>
          )}
        </section>

        {project.technologies && project.technologies.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-2xl font-bold">Technologies Used</h2>
            <div className="flex flex-wrap gap-3">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/10 bg-[#101713] px-4 py-2 text-gray-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}

        <section className="flex flex-wrap gap-4">
          <Link
            href={demoUrl}
            className="rounded-lg bg-lime-400 px-7 py-3 font-bold text-black hover:bg-lime-300"
          >
            Live Demo →
          </Link>

          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/20 px-7 py-3 font-bold hover:border-lime-400"
            >
              GitHub →
            </a>
          )}

          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/20 px-7 py-3 font-bold hover:border-lime-400"
            >
              External Website ↗
            </a>
          )}
        </section>
      </div>
    </main>
  );
}
