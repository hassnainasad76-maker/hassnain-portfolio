
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

const emptyForm = {
  title: '',
  category: '',
  description: '',
  technologies: '',
  image_url: '',
  live_url: '',
  github_url: '',
  featured: false,
};

export default function AdminDashboard() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const sessionResult = await Promise.race([
        supabase.auth.getSession(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Supabase session check timed out. Please refresh and try again.')), 12000)
        ),
      ]);

      if (!sessionResult.data.session) {
        router.replace('/admin/login');
        return;
      }

      await loadProjects();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Could not verify your login. Please refresh and try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadProjects() {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProjects(data || []);
  }

  async function uploadImage(file: File) {
    const extension = file.name.split('.').pop();
    const fileName = `${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from('project-images')
      .upload(fileName, file);

    if (error) {
      setMessage(error.message);
      return;
    }

    const { data } = supabase.storage
      .from('project-images')
      .getPublicUrl(fileName);

    setForm((previous) => ({
      ...previous,
      image_url: data.publicUrl,
    }));

    setMessage('Image uploaded successfully.');
  }

  async function saveProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage('');

    const projectData = {
      title: form.title,
      category: form.category,
      description: form.description,
      technologies: form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      image_url: form.image_url,
      live_url: form.live_url,
      github_url: form.github_url,
      featured: form.featured,
    };

    const result = editingId
      ? await supabase.from('projects').update(projectData).eq('id', editingId)
      : await supabase.from('projects').insert([projectData]);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setMessage('Project saved successfully.');
    setForm(emptyForm);
    setEditingId(null);
    await loadProjects();
  }

  function editProject(project: Project) {
    setEditingId(project.id);
    setForm({
      title: project.title || '',
      category: project.category || '',
      description: project.description || '',
      technologies: project.technologies?.join(', ') || '',
      image_url: project.image_url || '',
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      featured: project.featured || false,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteProject(id: string) {
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    const { error } = await supabase.from('projects').delete().eq('id', id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage('Project deleted.');
    await loadProjects();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080b09] p-10 text-white">
        Loading dashboard...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b09] px-5 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-lime-400">HASSNAIN ASAD</p>
            <h1 className="mt-2 text-3xl font-bold">Admin Dashboard</h1>
            <p className="mt-2 text-gray-400">Manage your portfolio projects.</p>
          </div>

          <button
            onClick={logout}
            className="rounded-lg border border-white/20 px-5 py-2 hover:border-lime-400"
          >
            Logout
          </button>
        </header>

        <form
          onSubmit={saveProject}
          className="mb-10 space-y-5 rounded-2xl border border-white/10 bg-[#101713] p-6"
        >
          <h2 className="text-xl font-bold text-lime-400">
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <input
              required
              placeholder="Project title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white"
            />

            <input
              placeholder="Category (Android App, Website...)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white"
            />
          </div>

          <textarea
            placeholder="Project description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <input
            placeholder="Technologies (React, Next.js, TypeScript)"
            value={form.technologies}
            onChange={(e) => setForm({ ...form, technologies: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Project image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadImage(file);
              }}
              className="w-full text-sm text-gray-300"
            />
            {form.image_url && (
              <p className="mt-2 break-all text-xs text-lime-400">
                Image uploaded: {form.image_url}
              </p>
            )}
          </div>

          <input
            placeholder="Live website URL"
            value={form.live_url}
            onChange={(e) => setForm({ ...form, live_url: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <input
            placeholder="GitHub URL"
            value={form.github_url}
            onChange={(e) => setForm({ ...form, github_url: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <label className="flex items-center gap-3 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Featured project
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-lg bg-lime-400 px-6 py-3 font-bold text-black hover:bg-lime-300"
            >
              {editingId ? 'Update Project' : 'Save Project'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="rounded-lg border border-white/20 px-6 py-3"
              >
                Cancel
              </button>
            )}
          </div>

          {message && <p className="text-sm text-lime-400">{message}</p>}
        </form>

        <section>
          <h2 className="mb-5 text-2xl font-bold">Your Projects</h2>

          {projects.length === 0 && (
            <p className="text-gray-400">No projects added yet.</p>
          )}

          <div className="space-y-4">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#101713] p-5"
              >
                <div>
                  <h3 className="font-bold">{project.title}</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    {project.category}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => editProject(project)}
                    className="rounded-lg border border-lime-400/50 px-4 py-2 text-lime-400"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteProject(project.id)}
                    className="rounded-lg border border-red-500/50 px-4 py-2 text-red-400"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <a href="/" className="mt-10 inline-block text-lime-400">
          ← View Website
        </a>
      </div>
    </main>
  );
}
