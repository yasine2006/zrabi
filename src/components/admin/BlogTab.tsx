"use client";

import { useState } from "react";
import { BookOpen, ImageIcon, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { uploadAdminImage } from "@/lib/admin/upload-client";
import { apiRequest } from "./admin-ui";
import { AdminCard } from "./admin-ui";

interface BlogPost {
  id: string;
  slug: string;
  titleFr: string;
  titleEn: string;
  titleAr?: string | null;
  excerptFr: string;
  excerptEn: string;
  excerptAr?: string | null;
  contentFr: string;
  contentEn: string;
  contentAr?: string | null;
  coverImage: string;
  category: string;
  readingMinutes: number;
  isPublished: boolean;
  publishedAt: string;
}

interface BlogTabProps {
  posts: BlogPost[];
  canWrite: boolean;
  onMutated: (message: string) => void;
}

const EMPTY_FORM = {
  slug: "",
  titleFr: "",
  titleEn: "",
  titleAr: "",
  excerptFr: "",
  excerptEn: "",
  excerptAr: "",
  contentFr: "",
  contentEn: "",
  contentAr: "",
  coverImage: "",
  category: "guide",
  readingMinutes: 5,
  isPublished: true,
};

export function BlogTab({ posts, canWrite, onMutated }: BlogTabProps) {
  const { t } = useStore();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setCreating(true);
    setError(null);
  }

  function openEdit(post: BlogPost) {
    setForm({
      slug: post.slug,
      titleFr: post.titleFr,
      titleEn: post.titleEn,
      titleAr: post.titleAr ?? "",
      excerptFr: post.excerptFr,
      excerptEn: post.excerptEn,
      excerptAr: post.excerptAr ?? "",
      contentFr: post.contentFr,
      contentEn: post.contentEn,
      contentAr: post.contentAr ?? "",
      coverImage: post.coverImage,
      category: post.category,
      readingMinutes: post.readingMinutes,
      isPublished: post.isPublished,
    });
    setEditingId(post.id);
    setCreating(true);
    setError(null);
  }

  function closeForm() {
    setCreating(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  }

  async function handleCover(file: File | undefined) {
    if (!file) return;
    setUploadingCover(true);
    setError(null);
    try {
      const url = await uploadAdminImage(file, { maxWidth: 1920 });
      setForm((current) => ({ ...current, coverImage: url }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed");
    } finally {
      setUploadingCover(false);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        slug: form.slug,
        titleFr: form.titleFr,
        titleEn: form.titleEn,
        titleAr: form.titleAr || undefined,
        excerptFr: form.excerptFr,
        excerptEn: form.excerptEn,
        excerptAr: form.excerptAr || undefined,
        contentFr: form.contentFr,
        contentEn: form.contentEn,
        contentAr: form.contentAr || undefined,
        category: form.category,
        coverImage: form.coverImage,
        readingMinutes: form.readingMinutes,
        isPublished: form.isPublished,
      };
      if (editingId) {
        await apiRequest(`/api/admin/blog/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/blog", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      closeForm();
      onMutated(
        editingId
          ? t("Article mis à jour.", "Article updated.", "تم تحديث المقال.")
          : t("Article créé.", "Article created.", "تم إنشاء المقال."),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!confirm(t("Supprimer cet article ?", "Delete this article?", "حذف هذا المقال؟"))) return;
    try {
      await apiRequest(`/api/admin/blog/${id}`, { method: "DELETE" });
      onMutated(t("Article supprimé.", "Article deleted.", "تم حذف المقال."));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error");
    }
  }

  return (
    <div className="space-y-6">
      <AdminCard>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-terracotta" />
            <div>
              <p className="eyebrow">{t("Journal", "Journal", "المدونة")}</p>
              <h2 className="text-lg text-ink">
                {t("Articles", "Articles", "المقالات")} ({posts.length})
              </h2>
            </div>
          </div>
          {canWrite ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-primary px-4 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              {t("Nouvel article", "New article", "مقال جديد")}
            </button>
          ) : null}
        </div>

        {error ? (
          <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-[0.72rem] text-red-700">
            {error}
          </p>
        ) : null}

        {creating ? (
          <form onSubmit={save} className="mt-5 space-y-3 border-t border-line pt-5">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-terracotta">
              {editingId
                ? t("Modifier l’article", "Edit article", "تعديل المقال")
                : t("Nouvel article", "New article", "مقال جديد")}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Slug</span>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="mon-article"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">
                  {t("Catégorie", "Category", "الفئة")}
                </span>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="field"
                />
              </label>
            </div>
            <label className="block">
              <span className="field-label">Titre FR</span>
              <input
                required
                value={form.titleFr}
                onChange={(e) => setForm({ ...form, titleFr: e.target.value })}
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Titre EN</span>
              <input
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Titre AR (optionnel)</span>
              <input
                value={form.titleAr}
                onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                className="field"
              />
            </label>
            <label className="block">
              <span className="field-label">Extrait FR</span>
              <textarea
                required
                rows={2}
                value={form.excerptFr}
                onChange={(e) => setForm({ ...form, excerptFr: e.target.value })}
                className="field-textarea"
              />
            </label>
            <label className="block">
              <span className="field-label">Extrait EN</span>
              <textarea
                required
                rows={2}
                value={form.excerptEn}
                onChange={(e) => setForm({ ...form, excerptEn: e.target.value })}
                className="field-textarea"
              />
            </label>
            <label className="block">
              <span className="field-label">Extrait AR (optionnel)</span>
              <textarea
                rows={2}
                dir="rtl"
                value={form.excerptAr}
                onChange={(e) => setForm({ ...form, excerptAr: e.target.value })}
                className="field-textarea"
              />
            </label>
            <label className="block">
              <span className="field-label">Contenu FR (markdown)</span>
              <textarea
                required
                rows={6}
                value={form.contentFr}
                onChange={(e) => setForm({ ...form, contentFr: e.target.value })}
                className="field-textarea"
              />
            </label>
            <label className="block">
              <span className="field-label">Contenu EN (markdown)</span>
              <textarea
                required
                rows={6}
                value={form.contentEn}
                onChange={(e) => setForm({ ...form, contentEn: e.target.value })}
                className="field-textarea"
              />
            </label>
            <label className="block">
              <span className="field-label">Contenu AR (markdown, optionnel)</span>
              <textarea
                rows={6}
                dir="rtl"
                value={form.contentAr}
                onChange={(e) => setForm({ ...form, contentAr: e.target.value })}
                className="field-textarea"
              />
            </label>
            <div className="rounded-2xl border border-line bg-background/70 p-4">
              <span className="field-label">
                {t("Image de couverture", "Cover image", "صورة الغلاف")}
              </span>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
                  {form.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.coverImage}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-muted/50">
                      <ImageIcon className="h-6 w-6" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <label className="btn-ghost inline-flex cursor-pointer items-center gap-2 px-3 py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingCover
                      ? t("Envoi…", "Uploading…", "جارٍ الرفع…")
                      : t("Importer une image", "Upload an image", "ارفع صورة")}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={busy || uploadingCover}
                      onChange={(e) => handleCover(e.target.files?.[0])}
                    />
                  </label>
                  <input
                    required
                    value={form.coverImage}
                    onChange={(e) =>
                      setForm({ ...form, coverImage: e.target.value })
                    }
                    placeholder="https://... ou /uploads/..."
                    className="field"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                />
                {t("Publié", "Published", "منشور")}
              </label>
              <label className="flex items-center gap-2 text-sm">
                <span>{t("Temps de lecture (min)", "Reading time (min)", "وقت القراءة (د)")}</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={form.readingMinutes}
                  onChange={(e) =>
                    setForm({ ...form, readingMinutes: Number(e.target.value) })
                  }
                  className="field w-20"
                />
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || uploadingCover}
                className="btn-primary px-4 py-2 text-xs"
              >
                {busy
                  ? "…"
                  : editingId
                    ? t("Enregistrer", "Save", "حفظ")
                    : t("Créer", "Create", "إنشاء")}
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="btn-ghost px-4 py-2 text-xs"
              >
                {t("Annuler", "Cancel", "إلغاء")}
              </button>
            </div>
          </form>
        ) : null}

        <div className="mt-5 space-y-2">
          {posts.length === 0 ? (
            <p className="text-sm text-muted">
              {t("Aucun article.", "No articles.", "لا توجد مقالات.")}
            </p>
          ) : (
            posts.map((post) => (
              <div
                key={post.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-background/70 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {post.titleFr}
                  </p>
                  <p className="text-[0.62rem] text-muted">
                    {post.slug} · {post.isPublished ? "✓" : "draft"} ·{" "}
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </p>
                </div>
                {canWrite ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(post)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink/70 transition hover:border-terracotta/40 hover:bg-terracotta/5 hover:text-terracotta"
                      aria-label={t("Modifier", "Edit", "تعديل")}
                      title={t("Modifier", "Edit", "تعديل")}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(post.id)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line text-red-600 transition hover:border-red-300 hover:bg-red-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            ))
          )}
        </div>
      </AdminCard>
    </div>
  );
}
