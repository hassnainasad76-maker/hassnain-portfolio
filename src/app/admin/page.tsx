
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
  image_urls: string[] | null;
  live_url: string | null;
  github_url: string | null;
  featured: boolean;
};

type ProjectForm = {
  title: string;
  category: string;
  description: string;
  technologies: string;
  image_urls: string[];
  live_url: string;
  github_url: string;
  featured: boolean;
};

const emptyForm: ProjectForm = {
  title: '',
  category: '',
  description: '',
  technologies: '',
  image_urls: [],
  live_url: '',
  github_url: '',
  featured: false,
};

export default function AdminDashboard() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const sessionResult = await Promise.race([
        supabase.auth.getSession(),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error('Supabase session check timed out. Please refresh and try again.')),
            12000
          )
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

  async function uploadImages(files: FileList | null) {
    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage('');

    const uploadedUrls: string[] = [];

    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          setMessage(`${file.name} is not a valid image.`);
          continue;
        }

        if (file.size > 10 * 1024 * 1024) {
          setMessage(`${file.name} is larger than 10 MB.`);
          continue;
        }

        const extension = file.name.split('.').pop() || 'jpg';
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

        const { error } = await supabase.storage
          .from('project-images')
          .upload(fileName, file);

        if (error) {
          setMessage(`Upload failed for ${file.name}: ${error.message}`);
          continue;
        }

        const { data } = supabase.storage
          .from('project-images')
          .getPublicUrl(fileName);

        uploadedUrls.push(data.publicUrl);
      }

      if (uploadedUrls.length > 0) {
        setForm((previous) => ({
          ...previous,
          image_urls: Array.from(
            new Set([...previous.image_urls, ...uploadedUrls])
          ),
        }));

        setMessage(`${uploadedUrls.length} picture(s) uploaded successfully.`);
      }
    } catch {
      setMessage('Something went wrong while uploading pictures.');
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url: string) {
    setForm((previous) => ({
      ...previous,
      image_urls: previous.image_urls.filter((image) => image !== url),
    }));
  }

  async function saveProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage('');
    setSaving(true);

    const projectData = {
      title: form.title.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      technologies: form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      image_url: form.image_urls[0] || null,
      image_urls: form.image_urls,
      live_url: form.live_url.trim(),
      github_url: form.github_url.trim(),
      featured: form.featured,
    };

    try {
      const result = editingId
        ? await supabase.from('projects').update(projectData).eq('id', editingId)
        : await supabase.from('projects').insert([projectData]);

      if (result.error) {
        setMessage(result.error.message);
        return;
      }

      setMessage('Project saved successfully!');
      setForm(emptyForm);
      setEditingId(null);

      await loadProjects();
    } finally {
      setSaving(false);
    }
  }

  function editProject(project: Project) {
    const images = Array.from(
      new Set([
        ...(project.image_urls || []),
        ...(project.image_url ? [project.image_url] : []),
      ])
    );

    setEditingId(project.id);

    setForm({
      title: project.title || '',
      category: project.category || '',
      description: project.description || '',
      technologies: project.technologies?.join(', ') || '',
      image_urls: images,
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      featured: project.featured || false,
    });

    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteProject(id: string) {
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
            <p className="mt-2 text-gray-400">
              Manage your portfolio projects.
            </p>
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
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white"
            />

            <input
              placeholder="Category (Android App, Website...)"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="rounded-lg border border-white/10 bg-black/30 p-3 text-white"
            />
          </div>

          <textarea
            placeholder="Project description"
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <input
            placeholder="Technologies (React, Next.js, TypeScript)"
            value={form.technologies}
            onChange={(e) =>
              setForm({ ...form, technologies: e.target.value })
            }
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Project Pictures (multiple images allowed)
            </label>

            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={(e) => {
                uploadImages(e.target.files);
                e.target.value = '';
              }}
              className="w-full text-sm text-gray-300"
            />

            <p className="mt-2 text-xs text-gray-500">
              Select multiple pictures together. Maximum 10 MB per image.
            </p>

            {uploading && (
              <p className="mt-3 text-sm text-lime-400">
                Uploading pictures...
              </p>
            )}

            {form.image_urls.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {form.image_urls.map((url, index) => (
                  <div
                    key={url}
                    className="relative overflow-hidden rounded-xl border border-white/10"
                  >
                    <img
                      src={url}
                      alt={`Project image ${index + 1}`}
                      className="h-32 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="absolute right-2 top-2 rounded-md bg-red-600 px-3 py-1 text-xs font-bold text-white"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <input
            placeholder="Live website URL"
            value={form.live_url}
            onChange={(e) =>
              setForm({ ...form, live_url: e.target.value })
            }
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <input
            placeholder="GitHub URL"
            value={form.github_url}
            onChange={(e) =>
              setForm({ ...form, github_url: e.target.value })
            }
            className="w-full rounded-lg border border-white/10 bg-black/30 p-3 text-white"
          />

          <label className="flex items-center gap-3 text-sm text-gray-300">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                setForm({ ...form, featured: e.target.checked })
              }
            />
            Featured project
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-lime-400 px-6 py-3 font-bold text-black hover:bg-lime-300 disabled:opacity-50"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Project'
                  : 'Save Project'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                  setMessage('');
                }}
                className="rounded-lg border border-white/20 px-6 py-3"
              >
                Cancel
              </button>
            )}
          </div>

          {message && (
            <p className="break-words text-sm text-lime-400">
              {message}
            </p>
          )}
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
                    {(project.image_urls || []).length ||
                      (project.image_url ? 1 : 0)}{' '}
                    picture(s)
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
