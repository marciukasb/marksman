import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProjects, saveProject, deleteProject } from '../lib/storage';
import { listEntries, workspaceId } from '../lib/workspace';
import { openProject } from '../lib/github';
import { describeOpenError } from '../lib/config';
import { useProject, useT } from '../context/ProjectContext';
import Button from '../components/ui/Button';
import type { Project } from '../types';
import styles from './ProjectsPage.module.scss';

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>(getProjects);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ label: '', owner: '', repo: '', pat: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setProject } = useProject();
  const t = useT();
  const navigate = useNavigate();

  async function handleOpen(project: Project) {
    setLoading(true);
    setError('');
    try {
      const { config, repoInfo } = await openProject(project.pat, project.owner, project.repo);
      setProject(project, config, repoInfo);
      navigate(`/${project.owner}/${project.repo}`);
    } catch (err) {
      setError(`${project.owner}/${project.repo}: ${describeOpenError(err, t)}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const project: Project = { id: generateId(), ...form };
    try {
      await openProject(project.pat, project.owner, project.repo);
      saveProject(project);
      setProjects(getProjects());
      setShowForm(false);
      setForm({ label: '', owner: '', repo: '', pat: '' });
    } catch (err) {
      setError(describeOpenError(err, t));
    }
  }

  async function handleDelete(project: Project) {
    const waiting = (await listEntries(workspaceId(project))).length;
    if (!confirm(t.projects.confirmRemove(project.label, waiting))) return;
    deleteProject(project.id);
    setProjects(getProjects());
  }

  return (
    <div className={styles.page}>
      {error && <p className={styles.error}>{error}</p>}

      <ul className={styles.list}>
        {projects.map(p => (
          <li key={p.id} className={styles.item}>
            <button className={styles.itemLabel} onClick={() => handleOpen(p)} disabled={loading}>
              <span>{p.label}</span>
              <span className={styles.itemRepo}>{p.owner}/{p.repo}</span>
            </button>
            <Button variant="danger" onClick={() => handleDelete(p)}>{t.projects.remove}</Button>
          </li>
        ))}
      </ul>

      {showForm ? (
        <form className={styles.form} onSubmit={handleAdd}>
          <h2>{t.projects.addTitle}</h2>
          <input required placeholder={t.projects.label} value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} />
          <input required placeholder={t.projects.ownerExample} value={form.owner} onChange={e => setForm(f => ({ ...f, owner: e.target.value }))} />
          <input required placeholder={t.projects.repoExample} value={form.repo} onChange={e => setForm(f => ({ ...f, repo: e.target.value }))} />
          <input required type="password" placeholder={t.projects.patLong} value={form.pat} onChange={e => setForm(f => ({ ...f, pat: e.target.value }))} />
          <div className={styles.formActions}>
            <Button type="submit">{t.projects.connect}</Button>
            <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>{t.cancel}</Button>
          </div>
        </form>
      ) : (
        <Button variant="secondary" onClick={() => setShowForm(true)}>{t.projects.add}</Button>
      )}
    </div>
  );
}
