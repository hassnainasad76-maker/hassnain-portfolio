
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
  const [image, setImage] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function checkLogin() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      if (!data.session) {
        router.replace('/admin/login');
        return;
      }

      await loadProjects();
      if (active) setLoading(false);
    }

    checkLogin();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) router.replace('/admin/login');
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  async function loadProjects() {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProjects((data || []) as Project[]);
  }

  function handleEdit(project: Project) {
    setEditingId(project.id);
    setImage(null);

    setForm({
      title: project.title,
      category: project.category || '',
      description: project.description || '',
      technologies: project.technologies?.join(', ') || '',
      image_url: project.image_url || '',
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      featured: project.featured,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setForm(emptyForm);
    setImage(null);
    setEditingId(null);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      let imageUrl = form.image_url;

      if (image) {
        const fileName = `${Date.now()}-${image.name.replace(/[^a-zA-Z0-9.-]/g, '-')}`;

        const { error: uploadError } = await supabase.storage
          .from('project-images')
          .upload(fileName, image, { upsert: true });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from('project-images')
          .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }

      const projectData = {
        title: form.title,
        category: form.category,
        description: form.description,
        technologies: form.technologies
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        image_url: imageUrl || null,
        live_url: form.live_url || null,
        github_url: form.github_url || null,
        featured: form.featured,
      };

      if (editingId) {
        const { error } = await supabase
          .from('projects')
          .update(projectData)
          .eq('id', editingId);

        if (error) throw error;
        setMessage('Project updated successfully!');
      } else {
        const { error } = await supabase
          .from('projects')
          .insert(projectData);

        if (error) throw error;
        setMessage('New project added successfully!');
      }

      resetForm();
      await loadProjects();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Are you sure you want to delete this project?')) {
      return;
    }

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage('Project deleted successfully!');
    await loadProjects();

    if (editingId === id) resetForm();
  }

  async function handleLogout() {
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
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-lime-400">
              HASSNAIN ASAD
            </p>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="mt-2 text-gray-400">
              Manage your portfolio projects.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/20 px-5 py-3 hover:border-lime-400 hover:text-lime-400"
          >
            Logout
          </button>
        </header>

        <section className="mb-10 rounded-2xl border border-white/10 bg-[#101713] p-6">
          <h2 className="mb-6 text-2xl font-bold">
            {editingId ? 'Edit Project' : 'Add New Project'}
          </h2>

          <form onSubmit={handleSave} className="grid gap-5 md:grid-cols-2">
            <input
              required
              placeholder="Project Title"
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

            <textarea
              placeholder="Project Description"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white md:col-span-2"
            />

            <input
              placeholder="Technologies (React, Next.js, TypeScript)"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white md:col-span-2"
            />

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm text-gray-300">
                Project Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-300"
              />
              {form.image_url && !image && (
                <p className="mt-2 text-xs text-gray-400">
                  Existing image is saved. Choose another file to replace it.
                </p>
              )}
            </div>

            <input
              type="url"
              placeholder="Live Website URL"
              value={form.live_url}
              onChange={(e) => setForm({ ...form, live_url: e.target.value })}
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white"
            />

            <input
              type="url"
              placeholder="GitHub URL"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white"
            />

            <label className="flex items-center gap-3 text-gray-300 md:col-span-2">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 accent-lime-400"
              />
              Show as Featured Project
            </label>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-lime-400 px-6 py-3 font-bold text-black disabled:opacity-50"
              >
                {saving ? 'Saving...' : editingId ? 'Update Project' : 'Add Project'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-white/20 px-6 py-3"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {message && (
            <p className="mt-5 text-sm text-lime-300">{message}</p>
          )}
        </section>

        <section>
          <h2 className="mb-5 text-2xl font-bold">
            Your Projects ({projects.length})
          </h2>

          {projects.length === 0 ? (
            <p className="text-gray-400">No projects added yet.</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-white/10 bg-[#101713] p-5"
                >
                  {project.image_url && (
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="mb-4 h-44 w-full rounded-lg object-cover"
                    />
                  )}

                  <h3 className="text-xl font-bold">{project.title}</h3>
                  <p className="mt-2 text-sm text-gray-400">
                    {project.category}
                  </p>
                  <p className="mt-3 text-sm text-gray-300">
                    {project.description}
                  </p>
                  <p className="mt-3 text-xs text-lime-400">
                    {project.technologies?.join(' • ')}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => handleEdit(project)}
                      className="rounded-lg border border-lime-400 px-4 py-2 text-sm text-lime-400"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(project.id)}
                      className="rounded-lg border border-red-500/50 px-4 py-2 text-sm text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
