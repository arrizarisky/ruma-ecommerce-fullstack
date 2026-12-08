'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  CheckIcon,
  EditPenIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PlusIcon,
  SearchIcon,
  SofaIcon,
  SparkleBadgeIcon,
  SpinnerIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import type {
  AdminRoomProductOption,
  AdminRoomSceneDTO,
} from '@/types/admin-rooms';
import {
  RoomSceneEditorModal,
  type RoomModalState,
} from './RoomSceneEditorModal';

interface RoomScenesManagerViewProps {
  initialScenes: AdminRoomSceneDTO[];
  catalogProducts: AdminRoomProductOption[];
}

type SceneStatusFilter = 'all' | 'active' | 'inactive';

export function RoomScenesManagerView({
  initialScenes,
  catalogProducts,
}: RoomScenesManagerViewProps) {
  const router = useRouter();
  const scenes = initialScenes;

  const [statusFilter, setStatusFilter] = useState<SceneStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modalState, setModalState] = useState<RoomModalState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyMap, setBusyMap] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const showToast = (
    message: string,
    variant: 'success' | 'error' = 'success'
  ) => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  const handleSuccessAndRefresh = (message: string) => {
    showToast(message, 'success');
    router.refresh();
  };

  const handleToggleActive = async (scene: AdminRoomSceneDTO) => {
    const busyKey = `toggle-${scene.id}`;
    if (busyMap[busyKey]) return;

    setBusyMap((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch(
        `/api/admin/rooms/${encodeURIComponent(scene.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: !scene.is_active }),
        }
      );
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal mengubah status ruangan.', 'error');
        return;
      }
      handleSuccessAndRefresh(
        `Ruangan "${scene.title}" ${
          !scene.is_active ? 'diaktifkan' : 'dinonaktifkan'
        }.`
      );
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setBusyMap((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const handleDeleteScene = async (scene: AdminRoomSceneDTO) => {
    const busyKey = `delete-${scene.id}`;
    if (busyMap[busyKey]) return;

    setBusyMap((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch(
        `/api/admin/rooms/${encodeURIComponent(scene.id)}`,
        { method: 'DELETE' }
      );
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal menghapus ruangan.', 'error');
        return;
      }
      setConfirmDeleteId(null);
      handleSuccessAndRefresh(`Ruangan "${scene.title}" berhasil dihapus.`);
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setBusyMap((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const totalScenes = scenes.length;
  const activeScenesCount = scenes.filter((s) => s.is_active).length;
  const totalHotspotsCount = scenes.reduce(
    (sum, s) => sum + s.hotspots.length,
    0
  );
  const avgDiscount =
    totalScenes > 0
      ? Math.round(
          scenes.reduce((sum, s) => sum + s.bundle_discount_percent, 0) /
            totalScenes
        )
      : 0;

  const filteredScenes = scenes.filter((scene) => {
    if (statusFilter === 'active' && !scene.is_active) return false;
    if (statusFilter === 'inactive' && scene.is_active) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hit =
        scene.title.toLowerCase().includes(q) ||
        scene.subtitle.toLowerCase().includes(q) ||
        scene.slug.toLowerCase().includes(q) ||
        scene.hotspots.some((h) =>
          h.product_name.toLowerCase().includes(q)
        );
      if (!hit) return false;
    }
    return true;
  });

  const nextSortOrder =
    scenes.length > 0
      ? Math.max(...scenes.map((s) => s.sort_order)) + 1
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
            Manajemen Shop by Room &amp; Hotspot Visual
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
            Kelola tab ruangan interaktif, unggah foto ke{' '}
            <code>product-media</code>, atur diskon paket bundle, dan tempatkan
            pin produk secara visual.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/?view=rooms"
            target="_blank"
            className="px-4 py-2.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#1A241E] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ExternalLinkIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span>Pratinjau Toko</span>
          </Link>

          <button
            type="button"
            id="admin-create-room-btn"
            onClick={() => setModalState({ mode: 'create' })}
            className="px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Tambah Ruangan Baru</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-in fade-in duration-200 ${
            toast.variant === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertInfoIcon className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckIcon className="w-4 h-4 text-[#047857] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Ruangan</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {totalScenes}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Ruangan Aktif</p>
          <p className="text-2xl font-extrabold text-[#047857] mt-1">
            {activeScenesCount}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            Total Pin Hotspot
          </p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {totalHotspotsCount}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            Rata-Rata Diskon Paket
          </p>
          <p className="text-2xl font-extrabold text-[#DB9558] mt-1">
            {avgDiscount}%
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `Semua (${totalScenes})` },
            { key: 'active', label: `Aktif (${activeScenesCount})` },
            {
              key: 'inactive',
              label: `Nonaktif (${totalScenes - activeScenesCount})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as SceneStatusFilter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#FCFBF8] text-[#4B5563] hover:bg-[#F3F4F6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul ruangan atau produk..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
          />
        </div>
      </div>

      {/* Room Scenes List */}
      {filteredScenes.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-2">
          <SofaIcon className="w-10 h-10 text-[#D1D5DB] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Tidak ada ruangan yang cocok
          </p>
          <p className="text-xs text-[#6B7280]">
            Ubah filter pencarian atau tambahkan ruangan Shop by Room baru.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredScenes.map((scene) => {
            const isToggling = Boolean(busyMap[`toggle-${scene.id}`]);
            const isDeleting = Boolean(busyMap[`delete-${scene.id}`]);
            const isConfirmingDelete = confirmDeleteId === scene.id;

            return (
              <section
                key={scene.id}
                className="rounded-3xl bg-white border border-[#F3F4F6] shadow-xs overflow-hidden"
              >
                <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  {/* Thumbnail with mini hotspot overlay */}
                  <div className="lg:col-span-4">
                    <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                      <ImageWithSkeleton
                        src={scene.image_url}
                        alt={scene.title}
                        objectFit="cover"
                        sizes="(max-width: 1024px) 100vw, 33vw"
                      />
                      {scene.hotspots.map((spot, idx) => (
                        <span
                          key={spot.id}
                          style={{
                            left: `${spot.x_percent}%`,
                            top: `${spot.y_percent}%`,
                          }}
                          title={`#${idx + 1} ${spot.product_name}`}
                          className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#1A241E] text-white border border-white text-[10px] font-extrabold flex items-center justify-center shadow-md pointer-events-none"
                        >
                          {idx + 1}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Scene Info & Attached Hotspots */}
                  <div className="lg:col-span-8 space-y-4 min-w-0">
                    <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#FCFBF8] border border-[#E5E7EB] text-[#4B5563]">
                            Urutan #{scene.sort_order}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCF9EA] border border-[#FDE68A] text-[#92400E] inline-flex items-center gap-1">
                            <SparkleBadgeIcon className="w-3 h-3 text-[#DB9558]" />
                            <span>
                              Diskon Bundle {scene.bundle_discount_percent}%
                            </span>
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-[#E5E7EB] text-[#4B5563] inline-flex items-center gap-1">
                            <MapPinIcon className="w-3 h-3 text-[#DB9558]" />
                            <span>{scene.hotspots.length} Pin Produk</span>
                          </span>
                          {scene.dimensions_label && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857]">
                              {scene.dimensions_label}
                            </span>
                          )}
                        </div>

                        <h2 className="text-lg sm:text-xl font-extrabold text-[#1A241E] truncate">
                          {scene.title}
                        </h2>
                        <p className="text-xs sm:text-sm font-medium text-[#4B5563]">
                          {scene.subtitle}
                        </p>
                        {scene.description && (
                          <p className="text-xs text-[#6B7280] line-clamp-2">
                            {scene.description}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => void handleToggleActive(scene)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                            scene.is_active
                              ? 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
                              : 'bg-[#F3F4F6] border-[#E5E7EB] text-[#6B7280]'
                          }`}
                        >
                          {isToggling && (
                            <SpinnerIcon className="w-3 h-3 animate-spin" />
                          )}
                          <span>{scene.is_active ? 'Aktif' : 'Nonaktif'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setModalState({ mode: 'edit', scene })
                          }
                          className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-xs font-bold text-[#1A241E] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <EditPenIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                          <span>Edit &amp; Pin</span>
                        </button>

                        {!isConfirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(scene.id)}
                            className="px-3 py-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <TrashDeleteIcon className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleDeleteScene(scene)}
                              className="px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {isDeleting && (
                                <SpinnerIcon className="w-3 h-3 animate-spin" />
                              )}
                              <span>Konfirmasi</span>
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#4B5563] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Hotspot Summary Chips */}
                    {scene.hotspots.length > 0 ? (
                      <div className="pt-3 border-t border-[#F3F4F6] flex flex-wrap gap-2">
                        {scene.hotspots.map((spot, idx) => (
                          <span
                            key={spot.id}
                            className={`px-2.5 py-1 rounded-xl border text-[11px] inline-flex items-center gap-1.5 ${
                              spot.product_is_active
                                ? 'bg-[#FCFBF8] border-[#E5E7EB] text-[#1A241E]'
                                : 'bg-amber-50 border-amber-200 text-amber-900'
                            }`}
                          >
                            <span className="w-4 h-4 rounded-full bg-[#1A241E] text-white text-[9px] font-extrabold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="font-semibold truncate max-w-[180px]">
                              {spot.product_name}
                            </span>
                            <span className="font-mono text-[10px] text-[#6B7280]">
                              ({spot.x_percent}%, {spot.y_percent}%)
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="pt-3 border-t border-[#F3F4F6] text-xs text-[#6B7280]">
                        Belum ada pin produk terpasang. Klik &quot;Edit &amp;
                        Pin&quot; untuk menambahkan hotspot pada foto ruangan.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}

      <RoomSceneEditorModal
        key={
          modalState
            ? modalState.mode === 'edit'
              ? `edit-${modalState.scene.id}-${modalState.scene.updated_at}`
              : 'create-room'
            : 'closed-room-modal'
        }
        modalState={modalState}
        catalogProducts={catalogProducts}
        defaultSortOrder={nextSortOrder}
        onClose={() => setModalState(null)}
        onSuccess={handleSuccessAndRefresh}
      />
    </div>
  );
}
