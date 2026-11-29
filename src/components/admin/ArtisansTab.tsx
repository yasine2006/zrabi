"use client";

import { ImageIcon, Pencil, Plus, Trash2, Upload, Users } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import type { AdminArtisan } from "@/lib/admin/types";
import { uploadAdminImage } from "@/lib/admin/upload-client";
import { AdminCard, apiRequest } from "./admin-ui";

interface ArtisansTabProps {
  artisans: AdminArtisan[];
  canWrite: boolean;
  onMutated: (message: string) => void;
}

const EMPTY_FORM = {
  slug: "",
  nameFr: "",
  nameEn: "",
  bioFr: "",
  bioEn: "",
  village: "",
  region: "",
  photoUrl: "",
  craftSince: "",
  isActive: true,
};

export function ArtisansTab({
  artisans,
  canWrite,
  onMutated,
}: ArtisansTabProps) {
  const { t } = useStore();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setCreating(true);
    setError(null);
  }

  function openEdit(artisan: AdminArtisan) {
    setForm({
      slug: artisan.slug,
      nameFr: artisan.nameFr,
      nameEn: artisan.nameEn,
      bioFr: artisan.bioFr,
      bioEn: artisan.bioEn,
      village: artisan.village,
      region: artisan.region,
      photoUrl: artisan.photoUrl ?? "",
      craftSince: artisan.craftSince ? String(artisan.craftSince) : "",
      isActive: artisan.isActive,
    });
    setEditingId(artisan.id);
    setCreating(true);
    setError(null);
  }

  function closeForm() {
    setCreating(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  }

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadAdminImage(file);
      setForm((current) => ({ ...current, photoUrl: url }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        slug: form.slug,
        nameFr: form.nameFr,
        nameEn: form.nameEn,
        bioFr: form.bioFr,
        bioEn: form.bioEn,
        village: form.village,
        region: form.region,
        photoUrl: form.photoUrl || null,
        craftSince: form.craftSince
          ? Number(form.craftSince)
          : null,
        isActive: form.isActive,
      };

      if (editingId) {
        await apiRequest(`/api/admin/artisans/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/admin/artisans", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      closeForm();
      onMutated(
        editingId
          ? t("Artisane mise à jour.", "Artisan updated.", "تم تحديث الحرفية.")
          : t("Artisane ajoutée.", "Artisan added.", "تمت إضافة الحرفية."),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(artisan: AdminArtisan) {
    const confirmed = confirm(
      t(
        `Supprimer ${artisan.nameFr} ?`,
        `Delete ${artisan.nameFr}?`,
        `حذف ${artisan.nameFr}؟`,
      ),
    );
    if (!confirmed) return;
    setError(null);
    try {
      await apiRequest(`/api/admin/artisans/${artisan.id}`, {
        method: "DELETE",
      });
      onMutated(t("Artisane supprimée.", "Artisan deleted.", "تم حذف الحرفية."));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Error");
    }
  }

  return (
    <div className="space-y-6">
      <AdminCard>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-terracotta" />
            <div>
              <p className="eyebrow">
                {t("Artisanes", "Artisans", "الحرفيات")}
              </p>
              <h2 className="text-lg text-ink">
                {t("Équipe", "Team", "الفريق")} ({artisans.length})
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
              {t("Nouvelle artisane", "New artisan", "حرفية جديدة")}
            </button>
          ) : null}
        </div>

        {error ? (
          <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-[0.72rem] text-red-700">
            {error}
          </p>
        ) : null}

        {creating ? (
          <form
            onSubmit={save}
            className="mt-5 space-y-3 border-t border-line pt-5"
          >
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-terracotta">
              {editingId
                ? t("Modifier l’artisane", "Edit artisan", "تعديل الحرفية")
                : t("Nouvelle artisane", "New artisan", "حرفية جديدة")}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Slug</span>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="yamna-amhrouch"
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">
                  {t("Depuis (année)", "Craft since (year)", "منذ (سنة)")}
                </span>
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={form.craftSince}
                  onChange={(e) =>
                    setForm({ ...form, craftSince: e.target.value })
                  }
                  className="field"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Nom FR</span>
                <input
                  required
                  value={form.nameFr}
                  onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">Nom EN</span>
                <input
                  required
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  className="field"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">
                  {t("Village", "Village", "القرية")}
                </span>
                <input
                  required
                  value={form.village}
                  onChange={(e) =>
                    setForm({ ...form, village: e.target.value })
                  }
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">
                  {t("Région", "Region", "المنطقة")}
                </span>
                <input
                  required
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  className="field"
                />
              </label>
            </div>

            <label className="block">
              <span className="field-label">Bio FR</span>
              <textarea
                required
                rows={3}
                value={form.bioFr}
                onChange={(e) => setForm({ ...form, bioFr: e.target.value })}
                className="field-textarea"
              />
            </label>
            <label className="block">
              <span className="field-label">Bio EN</span>
              <textarea
                required
                rows={3}
                value={form.bioEn}
                onChange={(e) => setForm({ ...form, bioEn: e.target.value })}
                className="field-textarea"
              />
            </label>

            <div className="rounded-2xl border border-line bg-background/70 p-4">
              <span className="field-label">
                {t("Photo de l’artisane", "Artisan photo", "صورة الحرفية")}
              </span>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
                  {form.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.photoUrl}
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
                    {uploading
                      ? t("Envoi…", "Uploading…", "جارٍ الرفع…")
                      : t("Importer une photo", "Upload a photo", "ارفع صورة")}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={busy || uploading}
                      onChange={(e) => handlePhoto(e.target.files?.[0])}
                    />
                  </label>
                  <input
                    value={form.photoUrl}
                    onChange={(e) =>
                      setForm({ ...form, photoUrl: e.target.value })
                    }
                    placeholder="https://... ou /uploads/..."
                    className="field"
                  />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
              />
              {t("Active", "Active", "نشطة")}
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || uploading}
                className="btn-primary px-4 py-2 text-xs"
              >
                {busy
                  ? "…"
                  : editingId
                    ? t("Enregistrer", "Save", "حفظ")
                    : t("Ajouter", "Add", "إضافة")}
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
          {artisans.length === 0 ? (
            <p className="text-sm text-muted">
              {t(
                "Aucune artisane. Ajoutez la première.",
                "No artisans. Add the first one.",
                "لا توجد حرفيات. أضف أول حرفية.",
              )}
            </p>
          ) : (
            artisans.map((artisan) => (
              <div
                key={artisan.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-line bg-background/70 px-4 py-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-line bg-surface">
                    {artisan.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artisan.photoUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-muted/50">
                        <ImageIcon className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {artisan.nameFr}
                    </p>
                    <p className="text-[0.62rem] text-muted">
                      {artisan.village} · {artisan.region} · {artisan.slug} ·{" "}
                      {artisan.isActive
                        ? t("active", "active", "نشطة")
                        : t("inactive", "inactive", "غير نشطة")}
                      {artisan.craftSince ? ` · ${artisan.craftSince}` : ""}
                    </p>
                  </div>
                </div>
                {canWrite ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(artisan)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink/70 transition hover:border-terracotta/40 hover:bg-terracotta/5 hover:text-terracotta"
                      aria-label={t("Modifier", "Edit", "تعديل")}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(artisan)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line text-red-600 transition hover:border-red-300 hover:bg-red-50"
                      aria-label={t("Supprimer", "Delete", "حذف")}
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
