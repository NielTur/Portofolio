import { useCallback, useEffect, useRef, useState } from 'react';
import { RouteLink } from '../../context/RouterContext';
import type {
  CertificateCategory,
  CertificateItem,
  CuratedProject,
  EducationItem,
  ExperienceItem,
  ExperienceType,
  LocalizedText,
  PortfolioConfig,
  SkillCategory,
  SkillItem,
  SkillProficiency,
} from '../../types/portfolio';
import './AdminPage.css';

type AdminTab =
  | 'profile'
  | 'skills'
  | 'experience'
  | 'certificates'
  | 'projects'
  | 'cv'
  | 'publish';

type EditableContent = Pick<
  PortfolioConfig,
  | 'siteTitle'
  | 'siteDescription'
  | 'email'
  | 'githubUsername'
  | 'cvUrl'
  | 'cvFilename'
  | 'cvUrlId'
  | 'cvFilenameId'
  | 'excludedRepos'
  | 'hero'
  | 'bio'
  | 'skills'
  | 'experience'
  | 'certificates'
  | 'socials'
  | 'otherProjects'
>;

interface CvData {
  fullName: string;
  headline: LocalizedText;
  location: string;
  email: string;
  portfolioUrl: string;
  portfolioLabel: string;
  linkedinUrl: string;
  linkedinLabel: string;
  githubUrl: string;
  githubLabel: string;
  photoUrl: string;
  summary: LocalizedText;
  skillGroups: { label: LocalizedText; items: string }[];
  projects: {
    name: string;
    role: LocalizedText;
    period: LocalizedText;
    stack: string;
    repoLabel: string;
    bullets: { en: string[]; id: string[] };
  }[];
  experience: {
    role: LocalizedText;
    organization: string;
    period: LocalizedText;
    bullets: { en: string[]; id: string[] };
  }[];
  education: {
    institution: string;
    degree: LocalizedText;
    period: LocalizedText;
    gpa: string;
    notes: LocalizedText;
  }[];
  certifications: {
    title: LocalizedText;
    issuer: string;
    date: string;
    credentialId: string;
  }[];
}

interface AdminFiles {
  cv: string[];
  certificates: string[];
}

const PHONE_STORAGE_KEY = 'niel-admin-private-phone';

const TABS: { id: AdminTab; label: string; accent?: boolean }[] = [
  { id: 'profile', label: 'Profil & Hero' },
  { id: 'skills', label: 'Tech Stack' },
  { id: 'experience', label: 'Pengalaman' },
  { id: 'certificates', label: 'Sertifikat' },
  { id: 'projects', label: 'Proyek & Kontak' },
  { id: 'cv', label: 'CV Builder & PDF', accent: true },
  { id: 'publish', label: 'Publish GitHub' },
];

function moveItem<T>(list: T[], idx: number, delta: number): T[] {
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(idx, 1);
  copy.splice(nextIdx, 0, item);
  return copy;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

function LocField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 2,
}: {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="adm-field">
      <span className="adm-label">{label}</span>
      <div className="adm-loc-grid">
        <label className="adm-loc-box">
          <span className="adm-loc-tag">EN</span>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
            />
          ) : (
            <input
              type="text"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
            />
          )}
        </label>
        <label className="adm-loc-box">
          <span className="adm-loc-tag adm-loc-tag--id">ID</span>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.id}
              onChange={(e) => onChange({ ...value, id: e.target.value })}
            />
          ) : (
            <input
              type="text"
              value={value.id}
              onChange={(e) => onChange({ ...value, id: e.target.value })}
            />
          )}
        </label>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('profile');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const [content, setContent] = useState<EditableContent | null>(null);
  const [cv, setCv] = useState<CvData | null>(null);
  const [files, setFiles] = useState<AdminFiles>({ cv: [], certificates: [] });
  const [dirtyContent, setDirtyContent] = useState(false);
  const [dirtyCv, setDirtyCv] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  // CV Builder preview & private phone (localStorage-only, never saved to Git)
  const [cvLang, setCvLang] = useState<'en' | 'id'>('en');
  const [cvVariant, setCvVariant] = useState<'ats' | 'photo'>('ats');
  const [privatePhone, setPrivatePhone] = useState<string>(() => {
    try {
      return localStorage.getItem(PHONE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [includePhone, setIncludePhone] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Git status
  const [gitInfo, setGitInfo] = useState<{ status: string[]; aheadCount: number } | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/__admin/data', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setContent(data.content);
      setCv(data.cv);
      setFiles(data.files || { cv: [], certificates: [] });
      setDirtyContent(false);
      setDirtyCv(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Gagal terhubung ke API admin lokal (${err.message}). Pastikan dijalankan lewat "npm run dev" di localhost.`
          : 'Gagal memuat data admin lokal.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGitStatus = useCallback(async () => {
    try {
      const res = await fetch('/__admin/git-status', { cache: 'no-store' });
      if (res.ok) setGitInfo(await res.json());
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (tab === 'publish') void loadGitStatus();
  }, [tab, loadGitStatus]);

  useEffect(() => {
    try {
      if (privatePhone.trim()) localStorage.setItem(PHONE_STORAGE_KEY, privatePhone);
      else localStorage.removeItem(PHONE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [privatePhone]);

  // Debounced live A4 CV preview
  useEffect(() => {
    if (tab !== 'cv' || !cv) return;
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/__admin/cv-preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cv,
            lang: cvLang,
            variant: cvVariant,
            phone: includePhone ? privatePhone.trim() : '',
          }),
        });
        if (res.ok) setPreviewHtml(await res.text());
      } catch {
        // ignore transient preview error
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [tab, cv, cvLang, cvVariant, includePhone, privatePhone]);

  const updateContent = (updater: (prev: EditableContent) => EditableContent) => {
    setContent((prev) => (prev ? updater(prev) : prev));
    setDirtyContent(true);
  };

  const updateCv = (updater: (prev: CvData) => CvData) => {
    setCv((prev) => (prev ? updater(prev) : prev));
    setDirtyCv(true);
  };

  const saveContent = async (): Promise<boolean> => {
    if (!content) return false;
    setBusy('save-content');
    try {
      const res = await fetch('/__admin/save-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan');
      setDirtyContent(false);
      showToast('ok', 'Data portofolio tersimpan ke src/data/portfolio-content.json');
      return true;
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Gagal menyimpan data web');
      return false;
    } finally {
      setBusy(null);
    }
  };

  const saveCv = async (silent = false): Promise<boolean> => {
    if (!cv) return false;
    setBusy('save-cv');
    try {
      const res = await fetch('/__admin/save-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cv),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan CV');
      setDirtyCv(false);
      if (!silent) showToast('ok', 'Data CV tersimpan (tanpa No. HP) ke src/data/cv-data.json');
      return true;
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Gagal menyimpan data CV');
      return false;
    } finally {
      setBusy(null);
    }
  };

  const handleUpload = async (folder: 'cv' | 'certificates', file: File): Promise<string | null> => {
    setBusy(`upload-${folder}`);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await fetch('/__admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder, filename: file.name, dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal upload file');
      setFiles((prev) => ({
        ...prev,
        [folder]: Array.from(new Set([...prev[folder], data.filename])).sort(),
      }));
      showToast('ok', `File diunggah: public/${data.path}`);
      return data.path as string;
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Gagal upload');
      return null;
    } finally {
      setBusy(null);
    }
  };

  const handlePublishCv = async () => {
    const saved = await saveCv(true);
    if (!saved) return;
    setBusy('publish-cv');
    try {
      const res = await fetch('/__admin/publish-cv', { method: 'POST' });
      const data = await res.json();
      if (res.status === 501 && data.fallbackPrint) {
        showToast('err', 'Chromium lokal tidak ditemukan. Gunakan tombol "Cetak / Save PDF".');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Gagal membuat PDF');
      const names = (data.generated || []).map((g: { filename: string }) => g.filename);
      setFiles((prev) => ({ ...prev, cv: Array.from(new Set([...prev.cv, ...names])).sort() }));
      showToast(
        'ok',
        `Tersimpan ${names.length} PDF publik (tanpa No. HP) di public/cv/${data.hasRealPhoto ? ' termasuk versi Foto!' : ' (versi Foto otomatis dibuat setelah foto diunggah).'}`,
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Gagal publish CV');
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!cv) return;
    setBusy('download-cv');
    try {
      const res = await fetch('/__admin/download-cv-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cv,
          lang: cvLang,
          variant: cvVariant,
          phone: includePhone ? privatePhone.trim() : '',
        }),
      });
      if (res.status === 501) {
        iframeRef.current?.contentWindow?.print();
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const tagLang = cvLang.toUpperCase();
      const tagVar = cvVariant === 'photo' ? 'Photo' : 'ATS';
      const tagPriv = includePhone && privatePhone.trim() ? '-Private' : '';
      const filename = `Dhaniel-Faturahman-CV-${tagLang}-${tagVar}${tagPriv}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('ok', `Mengunduh ${filename} (tidak disimpan ke Git).`);
    } catch {
      iframeRef.current?.contentWindow?.print();
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="adm-shell adm-center">
        <p className="adm-muted">Memuat panel admin lokal…</p>
      </div>
    );
  }

  if (error || !content || !cv) {
    return (
      <div className="adm-shell adm-center">
        <div className="adm-error-box">
          <h1>Admin Lokal Tidak Tersedia</h1>
          <p>{error || 'Data tidak ditemukan.'}</p>
          <RouteLink to="/" className="adm-btn adm-btn--primary">
            ← Kembali ke Portofolio
          </RouteLink>
        </div>
      </div>
    );
  }

  const pushCommand =
    'git status; git add .; git commit -m "chore: update portfolio and CV content"; git push';
  const cvPdfFiles = files.cv.filter((f) => f.toLowerCase().endsWith('.pdf'));

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <div className="adm-topbar__left">
          <RouteLink to="/" className="adm-back-link">
            ← Lihat Web
          </RouteLink>
          <strong className="adm-brand">NIEL // LOCAL ADMIN</strong>
          <span className="adm-local-pill">LOCALHOST ONLY · Tidak ikut deploy</span>
        </div>

        <div className="adm-topbar__right">
          {tab === 'cv' ? (
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={busy !== null}
              onClick={() => void saveCv()}
            >
              {busy === 'save-cv' ? 'Menyimpan…' : dirtyCv ? 'Simpan CV *' : 'Simpan CV'}
            </button>
          ) : (
            <button
              type="button"
              className="adm-btn adm-btn--primary"
              disabled={busy !== null}
              onClick={() => void saveContent()}
            >
              {busy === 'save-content'
                ? 'Menyimpan…'
                : dirtyContent
                  ? 'Simpan Web *'
                  : 'Simpan Web'}
            </button>
          )}
        </div>
      </header>

      {toast && (
        <div className={`adm-toast adm-toast--${toast.kind}`} role="status">
          {toast.text}
        </div>
      )}

      <nav className="adm-tabs" aria-label="Menu Admin">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`adm-tab${tab === t.id ? ' is-active' : ''}${t.accent ? ' is-accent' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.id === 'skills' ? ` (${content.skills.length})` : ''}
            {t.id === 'certificates' ? ` (${content.certificates.length})` : ''}
          </button>
        ))}
      </nav>

      <main className="adm-main">
        {/* === TAB 1: PROFIL & HERO === */}
        {tab === 'profile' && (
          <div className="adm-stack">
            <section className="adm-card">
              <h2>Pengaturan Umum & SEO</h2>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span className="adm-label">Judul Tab Browser (Site Title)</span>
                  <input
                    type="text"
                    value={content.siteTitle}
                    onChange={(e) =>
                      updateContent((c) => ({ ...c, siteTitle: e.target.value }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span className="adm-label">Email Publik</span>
                  <input
                    type="email"
                    value={content.email}
                    onChange={(e) => updateContent((c) => ({ ...c, email: e.target.value }))}
                  />
                </label>
                <label className="adm-field">
                  <span className="adm-label">Username GitHub</span>
                  <input
                    type="text"
                    value={content.githubUsername}
                    onChange={(e) =>
                      updateContent((c) => ({ ...c, githubUsername: e.target.value }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span className="adm-label">File CV Tombol Hero (EN)</span>
                  <select
                    value={content.cvUrl || ''}
                    onChange={(e) =>
                      updateContent((c) => ({
                        ...c,
                        cvUrl: e.target.value,
                        cvFilename: e.target.value.split('/').pop() || c.cvFilename,
                      }))
                    }
                  >
                    <option value="">— Sembunyikan tombol CV —</option>
                    {cvPdfFiles.map((f) => (
                      <option key={f} value={`cv/${f}`}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="adm-field">
                  <span className="adm-label">File CV Tombol Hero (ID)</span>
                  <select
                    value={content.cvUrlId || ''}
                    onChange={(e) =>
                      updateContent((c) => ({
                        ...c,
                        cvUrlId: e.target.value,
                        cvFilenameId: e.target.value.split('/').pop() || c.cvFilenameId,
                      }))
                    }
                  >
                    <option value="">— Ikuti CV EN —</option>
                    {cvPdfFiles.map((f) => (
                      <option key={f} value={`cv/${f}`}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="adm-field">
                <span className="adm-label">Meta Description (SEO)</span>
                <textarea
                  rows={2}
                  value={content.siteDescription}
                  onChange={(e) =>
                    updateContent((c) => ({ ...c, siteDescription: e.target.value }))
                  }
                />
              </label>
            </section>

            <section className="adm-card">
              <h2>Hero Section</h2>
              <LocField
                label="Headline Utama"
                value={content.hero.secondaryTagline}
                onChange={(v) =>
                  updateContent((c) => ({ ...c, hero: { ...c.hero, secondaryTagline: v } }))
                }
              />
              <LocField
                label="Deskripsi Singkat Kartu Hero"
                value={content.hero.cardDescription}
                multiline
                onChange={(v) =>
                  updateContent((c) => ({ ...c, hero: { ...c.hero, cardDescription: v } }))
                }
              />
            </section>

            <section className="adm-card">
              <h2>About Me</h2>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span className="adm-label">Domisili / Lokasi</span>
                  <input
                    type="text"
                    value={content.bio.location}
                    onChange={(e) =>
                      updateContent((c) => ({ ...c, bio: { ...c.bio, location: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span className="adm-label">Motto</span>
                  <input
                    type="text"
                    value={content.bio.motto || ''}
                    onChange={(e) =>
                      updateContent((c) => ({ ...c, bio: { ...c.bio, motto: e.target.value } }))
                    }
                  />
                </label>
              </div>
              <LocField
                label="Status Ketersediaan"
                value={content.bio.availability}
                onChange={(v) =>
                  updateContent((c) => ({ ...c, bio: { ...c.bio, availability: v } }))
                }
              />
              <LocField
                label="Headline About"
                value={content.bio.headline}
                onChange={(v) =>
                  updateContent((c) => ({ ...c, bio: { ...c.bio, headline: v } }))
                }
              />
              {content.bio.professionalParagraphs.map((para, idx) => (
                <LocField
                  key={idx}
                  label={`Paragraf ${idx + 1}`}
                  value={para}
                  multiline
                  rows={3}
                  onChange={(v) =>
                    updateContent((c) => {
                      const next = [...c.bio.professionalParagraphs];
                      next[idx] = v;
                      return { ...c, bio: { ...c.bio, professionalParagraphs: next } };
                    })
                  }
                />
              ))}
            </section>

            <section className="adm-card">
              <div className="adm-card-head">
                <h2>Pendidikan</h2>
                <button
                  type="button"
                  className="adm-btn adm-btn--sm"
                  onClick={() =>
                    updateContent((c) => ({
                      ...c,
                      bio: {
                        ...c.bio,
                        education: [
                          ...c.bio.education,
                          {
                            institution: 'Nama Institusi',
                            degree: { en: '', id: '' },
                            major: { en: '', id: '' },
                            period: { en: '', id: '' },
                            summary: { en: '', id: '' },
                          },
                        ],
                      },
                    }))
                  }
                >
                  + Tambah
                </button>
              </div>
              {content.bio.education.map((edu: EducationItem, idx: number) => (
                <div key={idx} className="adm-subcard">
                  <div className="adm-subcard-head">
                    <strong>{edu.institution || `Pendidikan #${idx + 1}`}</strong>
                    <div className="adm-row-btns">
                      <button
                        type="button"
                        className="adm-btn adm-btn--xs"
                        onClick={() =>
                          updateContent((c) => ({
                            ...c,
                            bio: { ...c.bio, education: moveItem(c.bio.education, idx, -1) },
                          }))
                        }
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--xs"
                        onClick={() =>
                          updateContent((c) => ({
                            ...c,
                            bio: { ...c.bio, education: moveItem(c.bio.education, idx, 1) },
                          }))
                        }
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn--xs adm-btn--danger"
                        onClick={() =>
                          updateContent((c) => ({
                            ...c,
                            bio: {
                              ...c.bio,
                              education: c.bio.education.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <label className="adm-field">
                    <span className="adm-label">Institusi</span>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.bio.education];
                          next[idx] = { ...edu, institution: e.target.value };
                          return { ...c, bio: { ...c.bio, education: next } };
                        })
                      }
                    />
                  </label>
                  <LocField
                    label="Jenjang / Gelar"
                    value={edu.degree}
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.bio.education];
                        next[idx] = { ...edu, degree: v };
                        return { ...c, bio: { ...c.bio, education: next } };
                      })
                    }
                  />
                  <LocField
                    label="Jurusan"
                    value={edu.major}
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.bio.education];
                        next[idx] = { ...edu, major: v };
                        return { ...c, bio: { ...c.bio, education: next } };
                      })
                    }
                  />
                  <LocField
                    label="Periode"
                    value={edu.period}
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.bio.education];
                        next[idx] = { ...edu, period: v };
                        return { ...c, bio: { ...c.bio, education: next } };
                      })
                    }
                  />
                  <LocField
                    label="Ringkasan"
                    value={edu.summary}
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.bio.education];
                        next[idx] = { ...edu, summary: v };
                        return { ...c, bio: { ...c.bio, education: next } };
                      })
                    }
                  />
                </div>
              ))}
            </section>
          </div>
        )}

        {/* === TAB 2: TECH STACK === */}
        {tab === 'skills' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Tech Stack & Skala Kemampuan</h2>
                <p className="adm-hint">
                  5 urutan teratas tampil langsung di beranda; sisanya muncul saat tombol “Lihat Semua” diklik.
                </p>
              </div>
              <button
                type="button"
                className="adm-btn adm-btn--sm"
                onClick={() =>
                  updateContent((c) => ({
                    ...c,
                    skills: [
                      ...c.skills,
                      {
                        id: `skill-${Date.now()}`,
                        name: 'Teknologi Baru',
                        category: 'tools',
                        proficiency: 'familiar',
                        summary: { en: '', id: '' },
                        iconKey: 'code',
                        projects: [],
                      },
                    ],
                  }))
                }
              >
                + Tambah Skill
              </button>
            </div>

            {content.skills.map((skill: SkillItem, idx: number) => (
              <div key={skill.id} className="adm-subcard">
                <div className="adm-subcard-head">
                  <strong>
                    #{idx + 1} {skill.name}{' '}
                    {idx < 5 && <span className="adm-chip">UTAMA</span>}
                  </strong>
                  <div className="adm-row-btns">
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => ({ ...c, skills: moveItem(c.skills, idx, -1) }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => ({ ...c, skills: moveItem(c.skills, idx, 1) }))
                      }
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs adm-btn--danger"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          skills: c.skills.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="adm-grid-4">
                  <label className="adm-field">
                    <span className="adm-label">Nama</span>
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.skills];
                          next[idx] = { ...skill, name: e.target.value };
                          return { ...c, skills: next };
                        })
                      }
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Kategori</span>
                    <select
                      value={skill.category}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.skills];
                          next[idx] = { ...skill, category: e.target.value as SkillCategory };
                          return { ...c, skills: next };
                        })
                      }
                    >
                      <option value="languages">Languages</option>
                      <option value="frameworks">Frameworks</option>
                      <option value="database">Database</option>
                      <option value="tools">Tools</option>
                    </select>
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Skala Kemampuan</span>
                    <select
                      value={skill.proficiency || 'working'}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.skills];
                          next[idx] = {
                            ...skill,
                            proficiency: e.target.value as SkillProficiency,
                          };
                          return { ...c, skills: next };
                        })
                      }
                    >
                      <option value="practical">Pengalaman Praktis</option>
                      <option value="working">Pemahaman Kerja</option>
                      <option value="familiar">Mengenal Dasar</option>
                    </select>
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Icon Key</span>
                    <input
                      type="text"
                      value={skill.iconKey}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.skills];
                          next[idx] = { ...skill, iconKey: e.target.value };
                          return { ...c, skills: next };
                        })
                      }
                    />
                  </label>
                </div>
                <LocField
                  label="Deskripsi Singkat"
                  value={skill.summary}
                  onChange={(v) =>
                    updateContent((c) => {
                      const next = [...c.skills];
                      next[idx] = { ...skill, summary: v };
                      return { ...c, skills: next };
                    })
                  }
                />
              </div>
            ))}
          </section>
        )}

        {/* === TAB 3: PENGALAMAN === */}
        {tab === 'experience' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Pengalaman & Organisasi</h2>
              <button
                type="button"
                className="adm-btn adm-btn--sm"
                onClick={() =>
                  updateContent((c) => ({
                    ...c,
                    experience: [
                      {
                        id: `exp-${Date.now()}`,
                        type: 'organization',
                        role: { en: '', id: '' },
                        organization: '',
                        period: { en: '', id: '' },
                        summary: { en: '', id: '' },
                        responsibilities: [{ en: '', id: '' }],
                      },
                      ...c.experience,
                    ],
                  }))
                }
              >
                + Tambah Pengalaman
              </button>
            </div>
            {content.experience.map((exp: ExperienceItem, idx: number) => (
              <div key={exp.id} className="adm-subcard">
                <div className="adm-subcard-head">
                  <strong>{exp.organization || `Pengalaman #${idx + 1}`}</strong>
                  <div className="adm-row-btns">
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          experience: moveItem(c.experience, idx, -1),
                        }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          experience: moveItem(c.experience, idx, 1),
                        }))
                      }
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs adm-btn--danger"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          experience: c.experience.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span className="adm-label">Organisasi / Perusahaan</span>
                    <input
                      type="text"
                      value={exp.organization}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.experience];
                          next[idx] = { ...exp, organization: e.target.value };
                          return { ...c, experience: next };
                        })
                      }
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Tipe</span>
                    <select
                      value={exp.type}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.experience];
                          next[idx] = { ...exp, type: e.target.value as ExperienceType };
                          return { ...c, experience: next };
                        })
                      }
                    >
                      <option value="organization">Organisasi</option>
                      <option value="internship">Magang / PKL</option>
                      <option value="project">Proyek</option>
                    </select>
                  </label>
                </div>
                <LocField
                  label="Peran / Posisi"
                  value={exp.role}
                  onChange={(v) =>
                    updateContent((c) => {
                      const next = [...c.experience];
                      next[idx] = { ...exp, role: v };
                      return { ...c, experience: next };
                    })
                  }
                />
                <LocField
                  label="Periode"
                  value={exp.period}
                  onChange={(v) =>
                    updateContent((c) => {
                      const next = [...c.experience];
                      next[idx] = { ...exp, period: v };
                      return { ...c, experience: next };
                    })
                  }
                />
                <div className="adm-field">
                  <div className="adm-subcard-head">
                    <span className="adm-label">Poin Tanggung Jawab</span>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => {
                          const next = [...c.experience];
                          next[idx] = {
                            ...exp,
                            responsibilities: [...exp.responsibilities, { en: '', id: '' }],
                          };
                          return { ...c, experience: next };
                        })
                      }
                    >
                      + Poin
                    </button>
                  </div>
                  {exp.responsibilities.map((r, rIdx) => (
                    <LocField
                      key={rIdx}
                      label={`Poin ${rIdx + 1}`}
                      value={r}
                      onChange={(v) =>
                        updateContent((c) => {
                          const next = [...c.experience];
                          const resps = [...exp.responsibilities];
                          resps[rIdx] = v;
                          next[idx] = { ...exp, responsibilities: resps };
                          return { ...c, experience: next };
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* === TAB 4: SERTIFIKAT === */}
        {tab === 'certificates' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <div>
                <h2>Sertifikat & Kredensial</h2>
                <p className="adm-hint">
                  4 urutan teratas tampil awal di beranda; sisanya muncul lewat tombol “Lihat Semua”. Unggah PDF/PNG langsung ke <code>public/certificates/</code>.
                </p>
              </div>
              <button
                type="button"
                className="adm-btn adm-btn--sm"
                onClick={() =>
                  updateContent((c) => ({
                    ...c,
                    certificates: [
                      {
                        id: `cert-${Date.now()}`,
                        title: { en: 'New Certificate', id: 'Sertifikat Baru' },
                        issuer: '',
                        issueDate: '2026-12',
                        credentialId: '',
                        credentialUrl: '',
                        documentUrl: '',
                        category: 'backend',
                        skills: [],
                        description: { en: '', id: '' },
                      },
                      ...c.certificates,
                    ],
                  }))
                }
              >
                + Tambah Sertifikat
              </button>
            </div>

            {content.certificates.map((cert: CertificateItem, idx: number) => (
              <div key={cert.id} className="adm-subcard">
                <div className="adm-subcard-head">
                  <strong>
                    #{idx + 1} {cert.title.id || cert.title.en}{' '}
                    {idx < 4 && <span className="adm-chip">UTAMA</span>}
                  </strong>
                  <div className="adm-row-btns">
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          certificates: moveItem(c.certificates, idx, -1),
                        }))
                      }
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          certificates: moveItem(c.certificates, idx, 1),
                        }))
                      }
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs adm-btn--danger"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          certificates: c.certificates.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <LocField
                  label="Judul Sertifikat"
                  value={cert.title}
                  onChange={(v) =>
                    updateContent((c) => {
                      const next = [...c.certificates];
                      next[idx] = { ...cert, title: v };
                      return { ...c, certificates: next };
                    })
                  }
                />
                <div className="adm-grid-4">
                  <label className="adm-field">
                    <span className="adm-label">Penerbit</span>
                    <input
                      type="text"
                      value={cert.issuer}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.certificates];
                          next[idx] = { ...cert, issuer: e.target.value };
                          return { ...c, certificates: next };
                        })
                      }
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Tanggal (YYYY-MM)</span>
                    <input
                      type="text"
                      value={cert.issueDate}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.certificates];
                          next[idx] = { ...cert, issueDate: e.target.value };
                          return { ...c, certificates: next };
                        })
                      }
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Kategori</span>
                    <select
                      value={cert.category}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.certificates];
                          next[idx] = {
                            ...cert,
                            category: e.target.value as CertificateCategory,
                          };
                          return { ...c, certificates: next };
                        })
                      }
                    >
                      <option value="backend">Database / Backend</option>
                      <option value="hki">HKI / Copyright</option>
                      <option value="security">IT & Security</option>
                      <option value="ai">AI & LLM</option>
                      <option value="seminar">Seminar</option>
                    </select>
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">ID Kredensial</span>
                    <input
                      type="text"
                      value={cert.credentialId}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.certificates];
                          next[idx] = { ...cert, credentialId: e.target.value };
                          return { ...c, certificates: next };
                        })
                      }
                    />
                  </label>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span className="adm-label">URL Verifikasi Online (opsional)</span>
                    <input
                      type="url"
                      value={cert.credentialUrl || ''}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.certificates];
                          next[idx] = { ...cert, credentialUrl: e.target.value };
                          return { ...c, certificates: next };
                        })
                      }
                    />
                  </label>
                  <div className="adm-field">
                    <span className="adm-label">File PDF / PNG (kosongkan jika privat spt HKI)</span>
                    <div className="adm-upload-row">
                      <select
                        value={cert.documentUrl || ''}
                        onChange={(e) =>
                          updateContent((c) => {
                            const next = [...c.certificates];
                            next[idx] = { ...cert, documentUrl: e.target.value };
                            return { ...c, certificates: next };
                          })
                        }
                      >
                        <option value="">— Metadata saja (tanpa file) —</option>
                        {files.certificates.map((f) => (
                          <option key={f} value={`certificates/${f}`}>
                            {f}
                          </option>
                        ))}
                      </select>
                      <label className="adm-btn adm-btn--xs">
                        Upload
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp"
                          hidden
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (!f) return;
                            const rel = await handleUpload('certificates', f);
                            if (rel) {
                              updateContent((c) => {
                                const next = [...c.certificates];
                                next[idx] = { ...cert, documentUrl: rel };
                                return { ...c, certificates: next };
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
                <LocField
                  label="Deskripsi"
                  value={cert.description}
                  multiline
                  rows={2}
                  onChange={(v) =>
                    updateContent((c) => {
                      const next = [...c.certificates];
                      next[idx] = { ...cert, description: v };
                      return { ...c, certificates: next };
                    })
                  }
                />
              </div>
            ))}
          </section>
        )}

        {/* === TAB 5: PROYEK & KONTAK === */}
        {tab === 'projects' && (
          <div className="adm-stack">
            <section className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Proyek Pilihan (Selain INAPIN)</h2>
                  <p className="adm-hint">
                    Studi kasus mendalam INAPIN & KlikBeres (beserta 20 screenshot asli) tetap aman di <code>portfolio.config.ts</code>.
                  </p>
                </div>
                <button
                  type="button"
                  className="adm-btn adm-btn--sm"
                  onClick={() =>
                    updateContent((c) => ({
                      ...c,
                      otherProjects: [
                        ...c.otherProjects,
                        {
                          id: `proj-${Date.now()}`,
                          name: 'Proyek Baru',
                          category: { en: 'Web Application', id: 'Aplikasi Web' },
                          status: { en: 'In Progress', id: 'Dalam Pengembangan' },
                          description: { en: '', id: '' },
                          technologies: ['Laravel', 'PHP', 'MySQL'],
                          highlights: [{ en: '', id: '' }],
                          contribution: { en: '', id: '' },
                          repositoryUrl: '',
                        },
                      ],
                    }))
                  }
                >
                  + Tambah Proyek
                </button>
              </div>
              {content.otherProjects.map((proj: CuratedProject, idx: number) => (
                <div key={proj.id} className="adm-subcard">
                  <div className="adm-subcard-head">
                    <strong>{proj.name}</strong>
                    <button
                      type="button"
                      className="adm-btn adm-btn--xs adm-btn--danger"
                      onClick={() =>
                        updateContent((c) => ({
                          ...c,
                          otherProjects: c.otherProjects.filter((_, i) => i !== idx),
                        }))
                      }
                    >
                      Hapus
                    </button>
                  </div>
                  <div className="adm-grid-2">
                    <label className="adm-field">
                      <span className="adm-label">Nama Proyek</span>
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) =>
                          updateContent((c) => {
                            const next = [...c.otherProjects];
                            next[idx] = { ...proj, name: e.target.value };
                            return { ...c, otherProjects: next };
                          })
                        }
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">URL GitHub</span>
                      <input
                        type="url"
                        value={proj.repositoryUrl}
                        onChange={(e) =>
                          updateContent((c) => {
                            const next = [...c.otherProjects];
                            next[idx] = { ...proj, repositoryUrl: e.target.value };
                            return { ...c, otherProjects: next };
                          })
                        }
                      />
                    </label>
                  </div>
                  <label className="adm-field">
                    <span className="adm-label">Teknologi (pisahkan dengan koma)</span>
                    <input
                      type="text"
                      value={proj.technologies.join(', ')}
                      onChange={(e) =>
                        updateContent((c) => {
                          const next = [...c.otherProjects];
                          next[idx] = {
                            ...proj,
                            technologies: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          return { ...c, otherProjects: next };
                        })
                      }
                    />
                  </label>
                  <LocField
                    label="Status"
                    value={proj.status}
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.otherProjects];
                        next[idx] = { ...proj, status: v };
                        return { ...c, otherProjects: next };
                      })
                    }
                  />
                  <LocField
                    label="Deskripsi"
                    value={proj.description}
                    multiline
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.otherProjects];
                        next[idx] = { ...proj, description: v };
                        return { ...c, otherProjects: next };
                      })
                    }
                  />
                  <LocField
                    label="Kontribusi"
                    value={proj.contribution}
                    onChange={(v) =>
                      updateContent((c) => {
                        const next = [...c.otherProjects];
                        next[idx] = { ...proj, contribution: v };
                        return { ...c, otherProjects: next };
                      })
                    }
                  />
                </div>
              ))}
            </section>

            <section className="adm-card">
              <h2>Tautan Kontak & Sosial Media</h2>
              <p className="adm-hint">
                Di section Contact hanya tampil Email & LinkedIn; GitHub & Instagram tampil di Footer.
              </p>
              {content.socials.map((soc, idx) => (
                <div key={soc.id} className="adm-subcard">
                  <div className="adm-grid-3">
                    <label className="adm-field">
                      <span className="adm-label">Platform</span>
                      <input type="text" value={soc.name} disabled />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">Handle / Teks</span>
                      <input
                        type="text"
                        value={soc.handle}
                        onChange={(e) =>
                          updateContent((c) => {
                            const next = [...c.socials];
                            next[idx] = {
                              ...soc,
                              handle: e.target.value,
                              copyValue: soc.platform === 'email' ? e.target.value : soc.copyValue,
                            };
                            return { ...c, socials: next };
                          })
                        }
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">URL</span>
                      <input
                        type="text"
                        value={soc.url}
                        onChange={(e) =>
                          updateContent((c) => {
                            const next = [...c.socials];
                            next[idx] = { ...soc, url: e.target.value };
                            return { ...c, socials: next };
                          })
                        }
                      />
                    </label>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        {/* === TAB 6: CV BUILDER & PDF === */}
        {tab === 'cv' && (
          <div className="adm-cv-split">
            <div className="adm-cv-editor">
              {/* Privacy Phone Banner */}
              <section className="adm-privacy-box">
                <h3>Nomor HP (Khusus Export Lamaran Pribadi)</h3>
                <p>
                  Disimpan <strong>hanya di browser lokal ini</strong> — <strong>TIDAK</strong> pernah ditulis ke{' '}
                  <code>cv-data.json</code>, <code>public/cv/</code>, atau ikut <code>git push</code>.
                </p>
                <div className="adm-grid-2">
                  <input
                    type="text"
                    placeholder="Contoh: +62 812-3456-7890"
                    value={privatePhone}
                    onChange={(e) => setPrivatePhone(e.target.value)}
                  />
                  <label className="adm-check">
                    <input
                      type="checkbox"
                      checked={includePhone}
                      onChange={(e) => setIncludePhone(e.target.checked)}
                    />
                    <span>Sertakan No. HP di preview & download pribadi</span>
                  </label>
                </div>
              </section>

              {/* Photo Upload */}
              <section className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Foto Formal CV (Opsional)</h2>
                    <p className="adm-hint">
                      {cv.photoUrl
                        ? `Aktif: public/${cv.photoUrl}`
                        : 'Belum ada foto formal. Unggah foto 3×4 (JPG/PNG) untuk mengaktifkan versi CV Dengan Foto.'}
                    </p>
                  </div>
                  <div className="adm-row-btns">
                    <label className="adm-btn adm-btn--sm adm-btn--primary">
                      {busy === 'upload-cv' ? 'Mengunggah…' : 'Unggah Foto'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (!f) return;
                          const ext = f.name.split('.').pop()?.toLowerCase() || 'jpg';
                          const renamed = new File([f], `cv-photo.${ext}`, { type: f.type });
                          const rel = await handleUpload('cv', renamed);
                          if (rel) updateCv((prev) => ({ ...prev, photoUrl: rel }));
                        }}
                      />
                    </label>
                    {cv.photoUrl && (
                      <button
                        type="button"
                        className="adm-btn adm-btn--sm adm-btn--danger"
                        onClick={() => updateCv((prev) => ({ ...prev, photoUrl: '' }))}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <section className="adm-card">
                <div className="adm-card-head">
                  <h2>Edit Konten CV ({cvLang.toUpperCase()})</h2>
                  <div className="adm-seg">
                    <button
                      type="button"
                      className={cvLang === 'en' ? 'is-active' : ''}
                      onClick={() => setCvLang('en')}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      className={cvLang === 'id' ? 'is-active' : ''}
                      onClick={() => setCvLang('id')}
                    >
                      Indonesia
                    </button>
                  </div>
                </div>

                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span className="adm-label">Nama Lengkap</span>
                    <input
                      type="text"
                      value={cv.fullName}
                      onChange={(e) => updateCv((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Domisili</span>
                    <input
                      type="text"
                      value={cv.location}
                      onChange={(e) => updateCv((p) => ({ ...p, location: e.target.value }))}
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Email</span>
                    <input
                      type="email"
                      value={cv.email}
                      onChange={(e) => updateCv((p) => ({ ...p, email: e.target.value }))}
                    />
                  </label>
                  <label className="adm-field">
                    <span className="adm-label">Headline ({cvLang.toUpperCase()})</span>
                    <input
                      type="text"
                      value={cv.headline[cvLang]}
                      onChange={(e) =>
                        updateCv((p) => ({
                          ...p,
                          headline: { ...p.headline, [cvLang]: e.target.value },
                        }))
                      }
                    />
                  </label>
                </div>

                <label className="adm-field">
                  <span className="adm-label">Ringkasan ({cvLang.toUpperCase()})</span>
                  <textarea
                    rows={3}
                    value={cv.summary[cvLang]}
                    onChange={(e) =>
                      updateCv((p) => ({
                        ...p,
                        summary: { ...p.summary, [cvLang]: e.target.value },
                      }))
                    }
                  />
                </label>

                <h3>Keahlian Teknis</h3>
                {cv.skillGroups.map((g, idx) => (
                  <div key={idx} className="adm-grid-2">
                    <input
                      type="text"
                      value={g.label[cvLang]}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.skillGroups];
                          next[idx] = { ...g, label: { ...g.label, [cvLang]: e.target.value } };
                          return { ...p, skillGroups: next };
                        })
                      }
                    />
                    <input
                      type="text"
                      value={g.items}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.skillGroups];
                          next[idx] = { ...g, items: e.target.value };
                          return { ...p, skillGroups: next };
                        })
                      }
                    />
                  </div>
                ))}

                <h3>Proyek (1 baris = 1 poin)</h3>
                {cv.projects.map((proj, idx) => (
                  <div key={idx} className="adm-subcard">
                    <div className="adm-grid-2">
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.projects];
                            next[idx] = { ...proj, name: e.target.value };
                            return { ...p, projects: next };
                          })
                        }
                      />
                      <input
                        type="text"
                        value={proj.role[cvLang]}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.projects];
                            next[idx] = { ...proj, role: { ...proj.role, [cvLang]: e.target.value } };
                            return { ...p, projects: next };
                          })
                        }
                      />
                    </div>
                    <textarea
                      rows={4}
                      value={(proj.bullets[cvLang] || []).join('\n')}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.projects];
                          next[idx] = {
                            ...proj,
                            bullets: { ...proj.bullets, [cvLang]: e.target.value.split('\n') },
                          };
                          return { ...p, projects: next };
                        })
                      }
                    />
                  </div>
                ))}

                <h3>Pengalaman (1 baris = 1 poin)</h3>
                {cv.experience.map((exp, idx) => (
                  <div key={idx} className="adm-subcard">
                    <div className="adm-grid-2">
                      <input
                        type="text"
                        value={exp.role[cvLang]}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.experience];
                            next[idx] = { ...exp, role: { ...exp.role, [cvLang]: e.target.value } };
                            return { ...p, experience: next };
                          })
                        }
                      />
                      <input
                        type="text"
                        value={exp.organization}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.experience];
                            next[idx] = { ...exp, organization: e.target.value };
                            return { ...p, experience: next };
                          })
                        }
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={(exp.bullets[cvLang] || []).join('\n')}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.experience];
                          next[idx] = {
                            ...exp,
                            bullets: { ...exp.bullets, [cvLang]: e.target.value.split('\n') },
                          };
                          return { ...p, experience: next };
                        })
                      }
                    />
                  </div>
                ))}

                <h3>Pendidikan & IPK</h3>
                {cv.education.map((ed, idx) => (
                  <div key={idx} className="adm-subcard">
                    <div className="adm-grid-3">
                      <input
                        type="text"
                        value={ed.institution}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.education];
                            next[idx] = { ...ed, institution: e.target.value };
                            return { ...p, education: next };
                          })
                        }
                      />
                      <input
                        type="text"
                        value={ed.period[cvLang]}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.education];
                            next[idx] = { ...ed, period: { ...ed.period, [cvLang]: e.target.value } };
                            return { ...p, education: next };
                          })
                        }
                      />
                      <input
                        type="text"
                        placeholder="IPK / GPA (mis. 3.84)"
                        value={ed.gpa}
                        onChange={(e) =>
                          updateCv((p) => {
                            const next = [...p.education];
                            next[idx] = { ...ed, gpa: e.target.value };
                            return { ...p, education: next };
                          })
                        }
                      />
                    </div>
                    <input
                      type="text"
                      value={ed.notes[cvLang]}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.education];
                          next[idx] = { ...ed, notes: { ...ed.notes, [cvLang]: e.target.value } };
                          return { ...p, education: next };
                        })
                      }
                    />
                  </div>
                ))}

                <h3>Sertifikasi di CV</h3>
                {cv.certifications.map((cert, idx) => (
                  <div key={idx} className="adm-grid-3">
                    <input
                      type="text"
                      value={cert.title[cvLang]}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.certifications];
                          next[idx] = { ...cert, title: { ...cert.title, [cvLang]: e.target.value } };
                          return { ...p, certifications: next };
                        })
                      }
                    />
                    <input
                      type="text"
                      value={cert.issuer}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.certifications];
                          next[idx] = { ...cert, issuer: e.target.value };
                          return { ...p, certifications: next };
                        })
                      }
                    />
                    <input
                      type="text"
                      value={cert.date}
                      onChange={(e) =>
                        updateCv((p) => {
                          const next = [...p.certifications];
                          next[idx] = { ...cert, date: e.target.value };
                          return { ...p, certifications: next };
                        })
                      }
                    />
                  </div>
                ))}
              </section>
            </div>

            {/* Sticky Live A4 Preview */}
            <aside className="adm-cv-preview">
              <div className="adm-preview-bar">
                <div className="adm-seg">
                  <button
                    type="button"
                    className={cvVariant === 'ats' ? 'is-active' : ''}
                    onClick={() => setCvVariant('ats')}
                  >
                    ATS Non-Foto
                  </button>
                  <button
                    type="button"
                    className={cvVariant === 'photo' ? 'is-active' : ''}
                    onClick={() => setCvVariant('photo')}
                  >
                    Dengan Foto
                  </button>
                </div>
                <span
                  className={`adm-status-tag ${
                    includePhone && privatePhone.trim() ? 'is-private' : 'is-public'
                  }`}
                >
                  {includePhone && privatePhone.trim()
                    ? 'PRIVAT · ADA NO. HP'
                    : 'PUBLIK · TANPA NO. HP'}
                </span>
              </div>

              <div className="adm-preview-actions">
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  disabled={busy !== null}
                  onClick={() => void handlePublishCv()}
                >
                  {busy === 'publish-cv'
                    ? 'Membuat PDF…'
                    : 'Simpan & Publish PDF Publik (Tanpa HP)'}
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--accent"
                  disabled={busy !== null}
                  onClick={() => void handleDownloadPdf()}
                >
                  {busy === 'download-cv'
                    ? 'Menyiapkan…'
                    : includePhone && privatePhone.trim()
                      ? 'Download PDF Pribadi (+HP)'
                      : 'Download PDF'}
                </button>
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => iframeRef.current?.contentWindow?.print()}
                >
                  Cetak / Save PDF
                </button>
              </div>

              <div className="adm-iframe-wrap">
                <iframe
                  ref={iframeRef}
                  title="Pratinjau CV A4"
                  className="adm-iframe"
                  srcDoc={previewHtml}
                />
              </div>
            </aside>
          </div>
        )}

        {/* === TAB 7: PUBLISH GITHUB === */}
        {tab === 'publish' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Publish Perubahan ke GitHub & Vercel</h2>
              <button
                type="button"
                className="adm-btn adm-btn--sm"
                onClick={() => void loadGitStatus()}
              >
                Muat Ulang Status
              </button>
            </div>
            <p className="adm-hint">
              Panel admin ini hanya mengubah file JSON & PDF publik di komputer lokal. Setelah puas dengan perubahan, jalankan perintah di bawah pada terminal PowerShell untuk mem-push ke GitHub (Vercel akan otomatis deploy ulang, dan halaman <code>/admin</code> <strong>tidak</strong> ikut ter-build).
            </p>

            <div className="adm-code-box">
              <code>{pushCommand}</code>
              <button
                type="button"
                className="adm-btn adm-btn--xs adm-btn--primary"
                onClick={async () => {
                  await navigator.clipboard?.writeText(pushCommand);
                  setCopiedCmd(true);
                  window.setTimeout(() => setCopiedCmd(false), 2000);
                }}
              >
                {copiedCmd ? 'Tersalin!' : 'Salin'}
              </button>
            </div>

            {gitInfo && (
              <div className="adm-subcard">
                <strong>
                  Commit lokal belum di-push: {gitInfo.aheadCount} · File berubah:{' '}
                  {gitInfo.status.length}
                </strong>
                {gitInfo.status.length > 0 ? (
                  <pre className="adm-pre">{gitInfo.status.join('\n')}</pre>
                ) : (
                  <p className="adm-hint">Working tree bersih.</p>
                )}
              </div>
            )}

            <div className="adm-subcard">
              <strong>File CV publik di public/cv/ ({files.cv.length})</strong>
              <p className="adm-hint">{files.cv.join(', ') || 'Belum ada file.'}</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
