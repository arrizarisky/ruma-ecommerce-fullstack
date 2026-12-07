'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FolderPlus,
  GripVertical,
  Info,
  Layers,
  Loader2,
  Lock,
  Magnet,
  Move,
  Plus,
  RotateCcw,
  RotateCw,
  Save,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { ARViewerDynamic } from '@/components/product/ARViewerDynamic';
import { ProductDetailModal } from '@/components/product/ProductDetailModal';
import { formatRupiah } from '@/lib/formatters';
import { MAX_MOODBOARD_ITEMS } from '@/lib/validators/moodboard';
import type {
  CatalogProduct,
  CatalogVariant,
  MoodboardCanvasNode,
  UserMoodboard,
} from '@/types/catalog';

interface MoodboardCanvasProps {
  products: CatalogProduct[];
  initialMoodboards: UserMoodboard[];
  isAuthenticated: boolean;
  preselectedProductSlug?: string;
  preselectedVariantSku?: string;
}

interface HydratedCanvasItem {
  instanceId: string;
  product: CatalogProduct;
  variant: CatalogVariant;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

interface DraggingCanvasItem {
  instanceId: string;
  startX: number;
  startY: number;
  origX: number;
  origY: number;
  hasMoved: boolean;
}

type RoomPresetKey = 'kos' | 'studio' | 'free';

const ROOM_PRESETS: Record<
  RoomPresetKey,
  { label: string; widthCm: number | null; lengthCm: number | null }
> = {
  kos: { label: 'Kos 3×3 m', widthCm: 300, lengthCm: 300 },
  studio: { label: 'Studio 21 m²', widthCm: 350, lengthCm: 600 },
  free: { label: 'Kanvas Bebas', widthCm: null, lengthCm: null },
};

function inferPresetFromDimensions(
  widthCm: number | null,
  lengthCm: number | null
): RoomPresetKey {
  if (widthCm === 300 && lengthCm === 300) return 'kos';
  if (widthCm === 350 && lengthCm === 600) return 'studio';
  if (widthCm === null && lengthCm === null) return 'free';
  return 'kos';
}

function buildInitialSampleItems(
  products: CatalogProduct[],
  preselectedProductSlug?: string,
  preselectedVariantSku?: string
): HydratedCanvasItem[] {
  if (products.length === 0) return [];

  const preselectedProduct = preselectedProductSlug
    ? products.find((p) => p.slug === preselectedProductSlug)
    : undefined;

  if (preselectedProduct) {
    const chosenVariant =
      (preselectedVariantSku
        ? preselectedProduct.variants.find(
            (v) => v.sku.toLowerCase() === preselectedVariantSku.toLowerCase()
          )
        : undefined) ?? preselectedProduct.defaultVariant;

    const companion = products.find((p) => p.id !== preselectedProduct.id);
    const items: HydratedCanvasItem[] = [
      {
        instanceId: 'mb-init-1',
        product: preselectedProduct,
        variant: chosenVariant,
        x: 80,
        y: 80,
        scale: 1,
        rotation: 0,
        zIndex: 10,
      },
    ];
    if (companion) {
      items.push({
        instanceId: 'mb-init-2',
        product: companion,
        variant: companion.defaultVariant,
        x: 320,
        y: 120,
        scale: 1,
        rotation: 0,
        zIndex: 11,
      });
    }
    return items;
  }

  const slots = [
    { product: products[0], x: 60, y: 60, scale: 1, zIndex: 10 },
    { product: products[1] ?? products[0], x: 320, y: 80, scale: 1.05, zIndex: 11 },
    {
      product: products[5] ?? products[2] ?? products[0],
      x: 100,
      y: 260,
      scale: 0.95,
      zIndex: 12,
    },
  ];

  return slots.map((slot, index) => ({
    instanceId: `mb-init-${index + 1}`,
    product: slot.product,
    variant: slot.product.defaultVariant,
    x: slot.x,
    y: slot.y,
    scale: slot.scale,
    rotation: 0,
    zIndex: slot.zIndex,
  }));
}

function hydrateNodes(
  nodes: MoodboardCanvasNode[],
  productsById: Map<string, CatalogProduct>
): HydratedCanvasItem[] {
  const result: HydratedCanvasItem[] = [];
  for (const node of nodes) {
    const product = productsById.get(node.productId);
    if (!product) continue;
    const variant =
      (node.variantId
        ? product.variants.find((v) => v.id === node.variantId)
        : undefined) ?? product.defaultVariant;
    result.push({
      instanceId: node.instanceId,
      product,
      variant,
      x: node.x,
      y: node.y,
      scale: node.scale,
      rotation: node.rotation,
      zIndex: node.zIndex,
    });
  }
  return result;
}

function serializeItems(items: HydratedCanvasItem[]): MoodboardCanvasNode[] {
  return items.slice(0, MAX_MOODBOARD_ITEMS).map((item) => ({
    instanceId: item.instanceId,
    productId: item.product.id,
    variantId: item.variant.id,
    x: Math.round(item.x),
    y: Math.round(item.y),
    scale: Number(item.scale.toFixed(2)),
    rotation: Math.round(item.rotation),
    zIndex: Math.round(item.zIndex),
  }));
}

export function MoodboardCanvas({
  products,
  initialMoodboards,
  isAuthenticated,
  preselectedProductSlug,
  preselectedVariantSku,
}: MoodboardCanvasProps) {
  const router = useRouter();
  const { addItemsBatch } = useCart();
  const canvasRef = useRef<HTMLDivElement>(null);
  const wasDraggingRef = useRef(false);
  const instanceCounterRef = useRef(1);

  const productsById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const [savedMoodboards, setSavedMoodboards] =
    useState<UserMoodboard[]>(initialMoodboards);
  const firstSavedBoard = !preselectedProductSlug
    ? initialMoodboards[0] ?? null
    : null;

  const [activeMoodboardId, setActiveMoodboardId] = useState<string | null>(
    firstSavedBoard?.id ?? null
  );
  const [boardTitle, setBoardTitle] = useState<string>(
    firstSavedBoard?.title ?? 'Denah Ruangan Saya'
  );
  const [roomPreset, setRoomPreset] = useState<RoomPresetKey>(() =>
    firstSavedBoard
      ? inferPresetFromDimensions(
          firstSavedBoard.roomWidthCm,
          firstSavedBoard.roomLengthCm
        )
      : 'kos'
  );

  const sampleItems = useMemo(
    () =>
      buildInitialSampleItems(
        products,
        preselectedProductSlug,
        preselectedVariantSku
      ),
    [products, preselectedProductSlug, preselectedVariantSku]
  );

  const [canvasItems, setCanvasItems] = useState<HydratedCanvasItem[]>(() =>
    firstSavedBoard
      ? hydrateNodes(firstSavedBoard.canvasState, productsById)
      : sampleItems
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    () => canvasItems[0]?.instanceId ?? null
  );
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [nextZIndex, setNextZIndex] = useState<number>(30);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Save/Delete async state
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sidebar search & category filter
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sidebarCategory, setSidebarCategory] = useState<string>('Semua');

  // Drag state
  const [draggedSidebarProduct, setDraggedSidebarProduct] =
    useState<CatalogProduct | null>(null);
  const [isCanvasDragOver, setIsCanvasDragOver] = useState(false);
  const [activeItemDrag, setActiveItemDrag] =
    useState<DraggingCanvasItem | null>(null);

  // Modals & notifications
  const [quickViewState, setQuickViewState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);
  const [arState, setArState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const showToast = useCallback(
    (message: string, variant: 'success' | 'error' = 'success') => {
      setToast({ message, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3000);
    },
    []
  );

  const sidebarCategories = useMemo(() => {
    const names = Array.from(new Set(products.map((p) => p.categoryName)));
    return ['Semua', ...names];
  }, [products]);

  const filteredSidebarProducts = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q);
      const matchesCategory =
        sidebarCategory === 'Semua' || p.categoryName === sidebarCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, sidebarSearch, sidebarCategory]);

  const totalAreaM2 = useMemo(
    () =>
      canvasItems.reduce(
        (sum, item) =>
          sum + (item.variant.lengthCm * item.variant.widthCm) / 10000,
        0
      ),
    [canvasItems]
  );

  const totalPrice = useMemo(
    () => canvasItems.reduce((sum, item) => sum + item.variant.price, 0),
    [canvasItems]
  );

  const applyCanvasChange = useCallback(
    (updater: (prev: HydratedCanvasItem[]) => HydratedCanvasItem[]) => {
      setCanvasItems((prev) => updater(prev));
      setHasUnsavedChanges(true);
    },
    []
  );

  // --- Drag & Drop from Sidebar ---
  const handleSidebarDragStart = (
    e: DragEvent<HTMLDivElement>,
    product: CatalogProduct
  ) => {
    setDraggedSidebarProduct(product);
    e.dataTransfer.setData('text/plain', product.id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleSidebarDragEnd = () => {
    setDraggedSidebarProduct(null);
    setIsCanvasDragOver(false);
  };

  const handleCanvasDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isCanvasDragOver) setIsCanvasDragOver(true);
  };

  const handleCanvasDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) {
      setIsCanvasDragOver(false);
    }
  };

  const addProductAtCoords = useCallback(
    (product: CatalogProduct, rawX: number, rawY: number) => {
      if (canvasItems.length >= MAX_MOODBOARD_ITEMS) {
        showToast(
          `Maksimal ${MAX_MOODBOARD_ITEMS} furnitur dalam satu kanvas moodboard.`,
          'error'
        );
        return;
      }

      const finalX = snapToGrid ? Math.round(rawX / 20) * 20 : Math.round(rawX);
      const finalY = snapToGrid ? Math.round(rawY / 20) * 20 : Math.round(rawY);
      const seq = instanceCounterRef.current++;
      const instanceId = `mb-item-${seq}`;

      const newItem: HydratedCanvasItem = {
        instanceId,
        product,
        variant: product.defaultVariant,
        x: finalX,
        y: finalY,
        scale: 1,
        rotation: 0,
        zIndex: nextZIndex,
      };

      setNextZIndex((z) => z + 1);
      applyCanvasChange((prev) => [...prev, newItem]);
      setSelectedItemId(instanceId);
    },
    [applyCanvasChange, canvasItems.length, nextZIndex, showToast, snapToGrid]
  );

  const handleCanvasDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsCanvasDragOver(false);

    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    const productId = e.dataTransfer.getData('text/plain');
    const productToAdd =
      draggedSidebarProduct ?? productsById.get(productId) ?? null;

    if (!productToAdd) return;

    const rect = canvasEl.getBoundingClientRect();
    const cardWidth = 176;
    const cardHeight = 160;
    let rawX = e.clientX - rect.left - cardWidth / 2;
    let rawY = e.clientY - rect.top - cardHeight / 2;
    rawX = Math.max(10, Math.min(rect.width - cardWidth - 10, rawX));
    rawY = Math.max(10, Math.min(rect.height - cardHeight - 10, rawY));

    addProductAtCoords(productToAdd, rawX, rawY);
    setDraggedSidebarProduct(null);
  };

  const handleAddProductClick = (product: CatalogProduct) => {
    const canvasEl = canvasRef.current;
    const width = canvasEl ? canvasEl.clientWidth : 700;
    const height = canvasEl ? canvasEl.clientHeight : 450;
    const step = canvasItems.length;
    const offsetX = 40 + ((step * 44) % Math.max(120, width - 260));
    const offsetY = 40 + ((step * 36) % Math.max(100, height - 240));
    addProductAtCoords(product, offsetX, offsetY);
  };

  // --- Pointer Drag on Canvas ---
  const handleItemPointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    item: HydratedCanvasItem
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    wasDraggingRef.current = false;

    setActiveItemDrag({
      instanceId: item.instanceId,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      hasMoved: false,
    });
  };

  useEffect(() => {
    if (!activeItemDrag) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - activeItemDrag.startX;
      const dy = e.clientY - activeItemDrag.startY;

      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        if (!activeItemDrag.hasMoved) {
          activeItemDrag.hasMoved = true;
          wasDraggingRef.current = true;
          setSelectedItemId(activeItemDrag.instanceId);
          setCanvasItems((prev) =>
            prev.map((item) =>
              item.instanceId === activeItemDrag.instanceId
                ? { ...item, zIndex: nextZIndex }
                : item
            )
          );
          setNextZIndex((z) => z + 1);
        }
      }

      if (!activeItemDrag.hasMoved) return;

      const canvasEl = canvasRef.current;
      const maxWidth = canvasEl ? canvasEl.clientWidth - 150 : 700;
      const maxHeight = canvasEl ? canvasEl.clientHeight - 140 : 450;

      let newX = Math.max(-20, Math.min(maxWidth, activeItemDrag.origX + dx));
      let newY = Math.max(-20, Math.min(maxHeight, activeItemDrag.origY + dy));

      if (snapToGrid) {
        newX = Math.round(newX / 20) * 20;
        newY = Math.round(newY / 20) * 20;
      }

      applyCanvasChange((prev) =>
        prev.map((item) =>
          item.instanceId === activeItemDrag.instanceId
            ? { ...item, x: newX, y: newY }
            : item
        )
      );
    };

    const handlePointerUp = () => {
      setActiveItemDrag(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [activeItemDrag, applyCanvasChange, nextZIndex, snapToGrid]);

  const handleItemClick = (
    e: ReactMouseEvent<HTMLDivElement>,
    item: HydratedCanvasItem
  ) => {
    e.stopPropagation();

    if (wasDraggingRef.current) {
      wasDraggingRef.current = false;
      setSelectedItemId(item.instanceId);
      return;
    }

    setSelectedItemId((prev) => {
      const next = prev === item.instanceId ? null : item.instanceId;
      if (next === item.instanceId) {
        setCanvasItems((curr) =>
          curr.map((i) =>
            i.instanceId === item.instanceId ? { ...i, zIndex: nextZIndex } : i
          )
        );
        setNextZIndex((z) => z + 1);
      }
      return next;
    });
  };

  // --- Item Controls ---
  const handleRotate = (instanceId: string, deltaDeg = 45) => {
    applyCanvasChange((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId
          ? { ...item, rotation: (item.rotation + deltaDeg) % 360 }
          : item
      )
    );
  };

  const handleScale = (instanceId: string, delta: number) => {
    applyCanvasChange((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId
          ? {
              ...item,
              scale: Math.max(
                0.6,
                Math.min(1.8, Number((item.scale + delta).toFixed(2)))
              ),
            }
          : item
      )
    );
  };

  const handleDuplicate = (instanceId: string) => {
    if (canvasItems.length >= MAX_MOODBOARD_ITEMS) {
      showToast(
        `Maksimal ${MAX_MOODBOARD_ITEMS} furnitur dalam satu kanvas.`,
        'error'
      );
      return;
    }
    const target = canvasItems.find((i) => i.instanceId === instanceId);
    if (!target) return;

    const newId = `mb-item-${instanceCounterRef.current++}`;
    const duplicated: HydratedCanvasItem = {
      ...target,
      instanceId: newId,
      x: target.x + 30,
      y: target.y + 30,
      zIndex: nextZIndex,
    };
    setNextZIndex((z) => z + 1);
    applyCanvasChange((prev) => [...prev, duplicated]);
    setSelectedItemId(newId);
  };

  const handleSelectVariant = (instanceId: string, variant: CatalogVariant) => {
    applyCanvasChange((prev) =>
      prev.map((item) =>
        item.instanceId === instanceId ? { ...item, variant } : item
      )
    );
  };

  const handleRemoveItem = (instanceId: string) => {
    applyCanvasChange((prev) =>
      prev.filter((item) => item.instanceId !== instanceId)
    );
    if (selectedItemId === instanceId) {
      setSelectedItemId(null);
    }
  };

  const handleResetCanvas = () => {
    applyCanvasChange(() => sampleItems);
    setSelectedItemId(sampleItems[0]?.instanceId ?? null);
  };

  // --- Database Moodboard Persistence ---
  const handleSelectSavedBoard = (boardId: string) => {
    if (!boardId) {
      setActiveMoodboardId(null);
      setBoardTitle('Denah Ruangan Baru');
      setRoomPreset('kos');
      setCanvasItems([]);
      setSelectedItemId(null);
      setHasUnsavedChanges(false);
      return;
    }

    const found = savedMoodboards.find((b) => b.id === boardId);
    if (!found) return;

    setActiveMoodboardId(found.id);
    setBoardTitle(found.title);
    setRoomPreset(
      inferPresetFromDimensions(found.roomWidthCm, found.roomLengthCm)
    );
    const hydrated = hydrateNodes(found.canvasState, productsById);
    setCanvasItems(hydrated);
    setSelectedItemId(hydrated[0]?.instanceId ?? null);
    setHasUnsavedChanges(false);
  };

  const handleNewBoard = () => {
    setActiveMoodboardId(null);
    setBoardTitle(`Denah Ruangan #${savedMoodboards.length + 1}`);
    setRoomPreset('kos');
    setCanvasItems(sampleItems);
    setSelectedItemId(sampleItems[0]?.instanceId ?? null);
    setHasUnsavedChanges(true);
  };

  const handleSaveMoodboard = async () => {
    if (!isAuthenticated) {
      showToast('Masuk ke akun RUMA untuk menyimpan desain moodboard Anda.');
      router.push('/login?next=/moodboard');
      return;
    }

    const trimmedTitle = boardTitle.trim() || 'Denah Ruangan Saya';
    const presetCfg = ROOM_PRESETS[roomPreset];
    const payload = {
      title: trimmedTitle,
      room_width_cm: presetCfg.widthCm,
      room_length_cm: presetCfg.lengthCm,
      canvas_state: serializeItems(canvasItems),
    };

    setIsSaving(true);
    try {
      const endpoint = activeMoodboardId
        ? `/api/moodboards/${activeMoodboardId}`
        : '/api/moodboards';
      const method = activeMoodboardId ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        data?: UserMoodboard;
        error?: string;
      };

      if (res.status === 401) {
        router.push('/login?next=/moodboard');
        return;
      }

      if (!res.ok || !json.data) {
        showToast(json.error ?? 'Gagal menyimpan moodboard.', 'error');
        return;
      }

      const saved = json.data;
      setActiveMoodboardId(saved.id);
      setBoardTitle(saved.title);
      setSavedMoodboards((prev) => [
        saved,
        ...prev.filter((b) => b.id !== saved.id),
      ]);
      setHasUnsavedChanges(false);
      showToast(`Moodboard "${saved.title}" berhasil disimpan ke akun Anda.`);
    } catch {
      showToast('Terjadi gangguan jaringan saat menyimpan moodboard.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteActiveMoodboard = async () => {
    if (!isAuthenticated || !activeMoodboardId) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/moodboards/${activeMoodboardId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errJson = (await res.json()) as { error?: string };
        showToast(errJson.error ?? 'Gagal menghapus moodboard.', 'error');
        return;
      }

      const remaining = savedMoodboards.filter(
        (b) => b.id !== activeMoodboardId
      );
      setSavedMoodboards(remaining);
      if (remaining[0]) {
        const nextBoard = remaining[0];
        setActiveMoodboardId(nextBoard.id);
        setBoardTitle(nextBoard.title);
        setRoomPreset(
          inferPresetFromDimensions(
            nextBoard.roomWidthCm,
            nextBoard.roomLengthCm
          )
        );
        const hydrated = hydrateNodes(nextBoard.canvasState, productsById);
        setCanvasItems(hydrated);
        setSelectedItemId(hydrated[0]?.instanceId ?? null);
      } else {
        setActiveMoodboardId(null);
        setBoardTitle('Denah Ruangan Saya');
        setCanvasItems(sampleItems);
      }
      setHasUnsavedChanges(false);
      showToast('Moodboard berhasil dihapus.');
    } catch {
      showToast('Gagal menghapus moodboard.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-8">
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-4 sm:right-8 z-60 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs sm:text-sm font-semibold max-w-sm animate-in fade-in slide-in-from-top-3 duration-200 ${
            toast.variant === 'error'
              ? 'bg-[#DC2626] text-white border-red-400/30'
              : 'bg-[#1A241E] text-white border-white/10'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
              toast.variant === 'error'
                ? 'bg-white/20 text-white'
                : 'bg-[#97A87A] text-[#1A241E]'
            }`}
          >
            {toast.variant === 'error' ? (
              <AlertCircle className="w-3.5 h-3.5" />
            ) : (
              <Check className="w-3 h-3 stroke-3" />
            )}
          </div>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Banner + DB Controls */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#F3F4F6] space-y-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs font-bold">
                <Layers className="w-3.5 h-3.5 text-[#97A87A]" />
                <span>Studio Moodboard 2D Interaktif</span>
              </div>
              {isAuthenticated ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#1A241E] text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#DB9558]" />
                  <span>
                    {hasUnsavedChanges
                      ? 'Perubahan belum disimpan'
                      : activeMoodboardId
                        ? 'Tersinkronisasi dengan Database'
                        : 'Siap disimpan ke akun Anda'}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] text-xs font-bold">
                  <Lock className="w-3.5 h-3.5 text-[#DB9558]" />
                  <span>Mode Tamu — Masuk untuk Menyimpan</span>
                </div>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight leading-tight">
              Drag &amp; Drop Furnitur ke Denah Ruangan
            </h1>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              Tarik produk nyata dari katalog RUMA ke dalam kanvas. Geser posisi
              dengan magnet grid, putar sudut, ganti warna varian, lalu simpan
              desain Anda ke akun.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleResetCanvas}
              className="px-3.5 py-2 rounded-2xl text-xs font-semibold text-[#6B7280] hover:text-[#DC2626] hover:bg-[#DC2626]/10 border border-[#E5E7EB] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Denah</span>
            </button>

            <button
              type="button"
              onClick={() => setSnapToGrid((prev) => !prev)}
              className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                snapToGrid
                  ? 'bg-[#97A87A] text-white border-[#97A87A] shadow-xs'
                  : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#FCFBF8]'
              }`}
            >
              <Magnet className="w-3.5 h-3.5" />
              <span>Magnet Grid (20cm): {snapToGrid ? 'Aktif' : 'Bebas'}</span>
            </button>

            <div className="flex items-center gap-1 bg-[#F3F4F6] p-1 rounded-2xl border border-[#F3F4F6]">
              {(['kos', 'studio', 'free'] as RoomPresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setRoomPreset(key);
                    setHasUnsavedChanges(true);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    roomPreset === key
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'text-[#4B5563] hover:text-[#1A241E]'
                  }`}
                >
                  {ROOM_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Save / Load Toolbar */}
        <div className="pt-5 border-t border-[#F3F4F6] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            {isAuthenticated && savedMoodboards.length > 0 && (
              <select
                aria-label="Pilih moodboard tersimpan"
                value={activeMoodboardId ?? ''}
                onChange={(e) => handleSelectSavedBoard(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#1A241E] cursor-pointer max-w-[220px]"
              >
                <option value="">+ Kanvas Baru</option>
                {savedMoodboards.map((mb) => (
                  <option key={mb.id} value={mb.id}>
                    {mb.title} ({mb.canvasState.length} item)
                  </option>
                ))}
              </select>
            )}

            <input
              type="text"
              value={boardTitle}
              onChange={(e) => {
                setBoardTitle(e.target.value);
                setHasUnsavedChanges(true);
              }}
              maxLength={80}
              placeholder="Judul Moodboard..."
              aria-label="Judul Moodboard"
              className="flex-1 min-w-[200px] max-w-xs px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
            />

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleNewBoard}
                className="px-3.5 py-2 rounded-xl border border-[#E5E7EB] hover:bg-[#FCFBF8] text-xs font-semibold text-[#1A241E] flex items-center gap-1.5 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#DB9558]" />
                <span>Moodboard Baru</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAuthenticated && activeMoodboardId && (
              <button
                type="button"
                onClick={() => void handleDeleteActiveMoodboard()}
                disabled={isDeleting}
                className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Hapus</span>
              </button>
            )}

            <button
              type="button"
              id="save-moodboard-btn"
              onClick={() => void handleSaveMoodboard()}
              disabled={isSaving}
              className="px-5 py-2.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4 text-[#DB9558]" />
              )}
              <span>
                {isSaving
                  ? 'Menyimpan...'
                  : isAuthenticated
                    ? 'Simpan Moodboard'
                    : 'Masuk untuk Simpan Moodboard'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 8 cols: Interactive Canvas */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#F3F4F6] shadow-xs p-5 sm:p-7 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F3F4F6] text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-[#1A241E] flex items-center gap-1.5 text-sm">
                <Move className="w-4 h-4 text-[#97A87A]" />
                <span>
                  {canvasItems.length}/{MAX_MOODBOARD_ITEMS} Furnitur di Kanvas
                </span>
              </span>
              <span className="text-[#D1D5DB]">|</span>
              <span className="text-[#6B7280] text-xs">
                Tapak Lantai:{' '}
                <strong className="text-[#1A241E] font-mono text-sm">
                  {totalAreaM2.toFixed(2)} m²
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetCanvas}
                className="px-3 py-1.5 text-xs text-[#4B5563] hover:text-[#1A241E] hover:bg-[#F3F4F6] rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tata Ulang</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  applyCanvasChange(() => []);
                  setSelectedItemId(null);
                }}
                className="px-3 py-1.5 text-xs text-[#DC2626] hover:bg-red-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Bersihkan Kanvas</span>
              </button>
            </div>
          </div>

          <div className="py-2.5 px-4 bg-[#FCFBF8] rounded-2xl border border-[#F3F4F6] mt-4 flex items-center justify-between gap-2 text-xs text-[#6B7280]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#97A87A] animate-pulse" />
              <span>
                <strong>Tarik &amp; Geser:</strong> Drag furnitur dari palet kanan
                ke kanvas, lalu geser posisinya dengan mouse atau sentuhan.
              </span>
            </div>
            <span className="hidden sm:inline text-[11px] font-mono text-[#9CA3AF]">
              Grid = 20×20 cm
            </span>
          </div>

          {/* Canvas Area */}
          <div
            ref={canvasRef}
            onDragOver={handleCanvasDragOver}
            onDragLeave={handleCanvasDragLeave}
            onDrop={handleCanvasDrop}
            onClick={() => setSelectedItemId(null)}
            className={`relative w-full h-[520px] sm:h-[600px] bg-[#FAFAF7] rounded-2xl overflow-hidden mt-4 border transition-all select-none ${
              isCanvasDragOver
                ? 'border-2 border-dashed border-[#97A87A] ring-4 ring-[#97A87A]/15 bg-[#ECFDF5]/60'
                : 'border-[#F3F4F6]'
            }`}
            style={{
              backgroundImage:
                'radial-gradient(#D1D5DB 1.5px, transparent 1.5px)',
              backgroundSize: '24px 24px',
            }}
          >
            {isCanvasDragOver && (
              <div className="absolute inset-0 bg-[#97A87A]/10 backdrop-blur-2xs flex flex-col items-center justify-center pointer-events-none z-50">
                <div className="bg-white/95 px-5 py-3 rounded-2xl shadow-xl border border-[#97A87A] flex items-center gap-3">
                  <Plus className="w-5 h-5 text-[#97A87A] animate-bounce" />
                  <div>
                    <div className="text-sm font-bold text-[#1A241E]">
                      Lepaskan di Sini!
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {draggedSidebarProduct
                        ? draggedSidebarProduct.name
                        : 'Letakkan furnitur pada kanvas'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {roomPreset === 'kos' && (
              <div className="absolute inset-10 border-2 border-dashed border-[#97A87A]/60 rounded-2xl pointer-events-none flex items-start justify-end p-3">
                <span className="text-xs font-bold text-[#047857] bg-white/95 px-3 py-1 rounded-xl shadow-xs border border-[#D1FAE5]">
                  Batas Kamar Kos 3 × 3 m (9 m²)
                </span>
              </div>
            )}
            {roomPreset === 'studio' && (
              <div className="absolute inset-5 border-2 border-dashed border-[#DB9558]/60 rounded-2xl pointer-events-none flex items-start justify-end p-3">
                <span className="text-xs font-bold text-[#DB9558] bg-white/95 px-3 py-1 rounded-xl shadow-xs border border-[#FDE68A]">
                  Batas Apartemen Studio 3.5 × 6 m (21 m²)
                </span>
              </div>
            )}

            {canvasItems.map((item) => {
              const isSelected = selectedItemId === item.instanceId;
              const isBeingDragged =
                activeItemDrag?.instanceId === item.instanceId;

              return (
                <div
                  key={item.instanceId}
                  onPointerDown={(e) => handleItemPointerDown(e, item)}
                  onClick={(e) => handleItemClick(e, item)}
                  className={`absolute touch-none transition-shadow ${
                    isBeingDragged
                      ? 'cursor-grabbing z-40 scale-105 shadow-2xl'
                      : 'cursor-grab hover:shadow-lg'
                  }`}
                  style={{
                    left: `${item.x}px`,
                    top: `${item.y}px`,
                    zIndex: item.zIndex || 10,
                    transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
                    transformOrigin: 'center center',
                  }}
                >
                  <div
                    className={`bg-white p-3 rounded-2xl border transition-all w-44 sm:w-52 ${
                      isSelected
                        ? 'border-[#DB9558] ring-3 ring-[#DB9558]/25 shadow-xl'
                        : 'border-[#F3F4F6] shadow-md hover:border-[#97A87A]/50'
                    }`}
                  >
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-[#F3F4F6] mb-2">
                      <ImageWithSkeleton
                        src={item.variant.imageUrl}
                        alt={item.product.name}
                        objectFit="cover"
                        sizes="208px"
                        className="pointer-events-none"
                      />

                      <div className="absolute top-1.5 left-1.5 bg-[#1A241E]/75 text-white p-1 rounded-md flex items-center gap-0.5 text-[9px] font-mono pointer-events-none backdrop-blur-xs">
                        <GripVertical className="w-3 h-3 text-white/80" />
                        <span>GESER</span>
                      </div>

                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickViewState({
                            product: item.product,
                            variant: item.variant,
                          });
                        }}
                        className="absolute top-1.5 right-1.5 p-1.5 bg-white/90 hover:bg-white text-[#1A241E] rounded-lg shadow-xs transition-colors cursor-pointer"
                        title="Quick View Furnitur"
                        aria-label={`Quick View ${item.product.name}`}
                      >
                        <Eye className="w-3.5 h-3.5 text-[#97A87A]" />
                      </button>

                      {isBeingDragged && (
                        <div className="absolute bottom-1.5 inset-x-1.5 bg-[#1A241E]/90 text-white text-[10px] text-center font-mono py-0.5 rounded backdrop-blur-xs">
                          X: {Math.round(item.x)} | Y: {Math.round(item.y)}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div
                        className="text-xs font-bold text-[#1A241E] truncate"
                        title={item.product.name}
                      >
                        {item.product.name}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#6B7280] font-mono">
                        <span>
                          {item.variant.lengthCm}×{item.variant.widthCm} cm
                        </span>
                        <span className="font-semibold text-[#97A87A]">
                          {(
                            (item.variant.lengthCm * item.variant.widthCm) /
                            10000
                          ).toFixed(2)}{' '}
                          m²
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-[#F3F4F6]">
                        <span className="text-xs font-extrabold text-[#DB9558]">
                          {formatRupiah(item.variant.price)}
                        </span>

                        <div
                          className="flex items-center gap-1"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {item.product.variants.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() =>
                                handleSelectVariant(item.instanceId, v)
                              }
                              className={`w-3.5 h-3.5 rounded-full border transition-all cursor-pointer ${
                                item.variant.id === v.id
                                  ? 'ring-2 ring-[#DB9558] scale-110'
                                  : 'border-black/20 hover:scale-105'
                              }`}
                              style={{ backgroundColor: v.colorHex }}
                              title={v.colorName}
                              aria-label={`Pilih warna ${v.colorName}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {isSelected && (
                      <div
                        className="absolute -top-12 left-1/2 -translate-x-1/2 bg-[#1A241E] text-white rounded-xl p-1.5 flex items-center gap-1.5 shadow-2xl z-50 border border-white/10"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleRotate(item.instanceId, 45)}
                          className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                          title="Putar 45°"
                          aria-label="Putar 45 derajat"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleScale(item.instanceId, 0.1)}
                          className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                          title="Perbesar"
                          aria-label="Perbesar ukuran"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleScale(item.instanceId, -0.1)}
                          className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                          title="Perkecil"
                          aria-label="Perkecil ukuran"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(item.instanceId)}
                          className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                          title="Duplikat"
                          aria-label="Duplikat furnitur"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-px h-4 bg-white/20 mx-0.5" />
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.instanceId)}
                          className="p-1.5 hover:bg-red-600 rounded-lg text-red-400 hover:text-white transition-colors cursor-pointer"
                          title="Hapus"
                          aria-label="Hapus dari kanvas"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {canvasItems.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-[#9CA3AF] pointer-events-none p-6 text-center">
                <div className="w-16 h-16 rounded-3xl bg-white border border-[#F3F4F6] flex items-center justify-center mb-3 shadow-xs">
                  <Move className="w-8 h-8 text-[#97A87A]" />
                </div>
                <h3 className="font-bold text-[#1A241E] text-base mb-1">
                  Kanvas Kosong
                </h3>
                <p className="text-xs max-w-sm text-[#6B7280] leading-relaxed">
                  Tarik (drag) furnitur dari katalog sebelah kanan atau klik
                  tombol &ldquo;+&rdquo; untuk mulai menyusun denah ruangan.
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6B7280]">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#97A87A] shrink-0" />
              <span>
                Klik kartu furnitur di kanvas untuk memutar, mengubah skala,
                duplikasi, atau mengganti warna varian.
              </span>
            </div>
            <div className="font-mono text-[11px] text-[#9CA3AF] shrink-0">
              Objek aktif: {canvasItems.length}
            </div>
          </div>
        </div>

        {/* Right 4 cols: Palette & Composition Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#F3F4F6] shadow-xs space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-base text-[#1A241E] flex items-center gap-2">
                  <span>Koleksi Furnitur</span>
                  <span className="text-xs font-normal text-[#6B7280]">
                    ({filteredSidebarProducts.length})
                  </span>
                </h3>
                <span className="text-[11px] font-bold text-[#047857] bg-[#ECFDF5] border border-[#D1FAE5] px-2 py-0.5 rounded-full">
                  Katalog DB
                </span>
              </div>
              <p className="text-xs text-[#6B7280]">
                Seret kartu ke kanvas atau klik tombol +:
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Cari meja, kursi, sofa bed..."
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] focus:border-[#97A87A] focus:bg-white focus:outline-none transition-all text-[#1A241E] placeholder:text-[#9CA3AF]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {sidebarCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSidebarCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      sidebarCategory === cat
                        ? 'bg-[#1A241E] text-white'
                        : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredSidebarProducts.map((p) => (
                <div
                  key={p.id}
                  draggable
                  onDragStart={(e) => handleSidebarDragStart(e, p)}
                  onDragEnd={handleSidebarDragEnd}
                  className="p-3 rounded-2xl border border-[#F3F4F6] hover:border-[#97A87A] hover:shadow-sm bg-white flex items-center justify-between gap-3 text-xs transition-all cursor-grab active:cursor-grabbing group select-none"
                >
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#F3F4F6] shrink-0 border border-[#F3F4F6]">
                    <ImageWithSkeleton
                      src={p.defaultVariant.imageUrl}
                      alt={p.name}
                      objectFit="cover"
                      sizes="56px"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs text-[#1A241E] truncate group-hover:text-[#DB9558] transition-colors">
                      {p.name}
                    </div>
                    <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">
                      {p.defaultVariant.lengthCm}×{p.defaultVariant.widthCm}×
                      {p.defaultVariant.heightCm} cm
                    </div>
                    <div className="text-xs font-bold text-[#DB9558] mt-0.5">
                      {formatRupiah(p.defaultVariant.price)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddProductClick(p)}
                    className="p-2 rounded-xl bg-[#F3F4F6] hover:bg-[#1A241E] hover:text-white text-[#1A241E] transition-colors cursor-pointer shrink-0"
                    title="Tambah ke Kanvas"
                    aria-label={`Tambah ${p.name} ke Kanvas`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {filteredSidebarProducts.length === 0 && (
                <div className="text-center py-8 text-xs text-[#9CA3AF]">
                  Tidak ada furnitur yang cocok dengan pencarian.
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#FCFBF8] p-6 rounded-3xl border border-[#F3F4F6] space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#1A241E] mb-1">
                <Sparkles className="w-4 h-4 text-[#DB9558]" />
                <span>Ringkasan Komposisi Ruangan</span>
              </div>
              <p className="text-xs text-[#6B7280]">
                Estimasi total investasi seluruh furnitur yang sedang Anda tata
                di kanvas.
              </p>
            </div>

            <div className="text-xs space-y-2 pt-2 border-t border-[#F3F4F6]">
              <div className="flex justify-between text-[#6B7280]">
                <span>Total Item di Kanvas:</span>
                <span className="font-bold text-[#1A241E]">
                  {canvasItems.length} produk
                </span>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <span>Estimasi Tapak Lantai:</span>
                <span className="font-bold text-[#97A87A]">
                  {totalAreaM2.toFixed(2)} m²
                </span>
              </div>
              <div className="flex justify-between font-extrabold text-[#1A241E] text-sm pt-2 border-t border-[#F3F4F6]">
                <span>Total Estimasi:</span>
                <span className="text-[#DB9558] text-base">
                  {formatRupiah(totalPrice)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                const validItems = canvasItems
                  .filter((item) => item.variant.stock > 0)
                  .map((item) => ({
                    variantId: item.variant.id,
                    quantity: 1,
                    includeAssembly: false,
                    productName: item.product.name,
                  }));
                if (validItems.length === 0) {
                  showToast(
                    'Stok seluruh furnitur di kanvas sedang habis.',
                    'error'
                  );
                  return;
                }
                await addItemsBatch(validItems, {
                  label: `Paket komposisi (${validItems.length} furnitur)`,
                  redirectToCart: true,
                });
              }}
              disabled={canvasItems.length === 0}
              className="w-full py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-[#1A241E] hover:bg-[#1A241E]/90 text-white transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4 text-[#DB9558]" />
              <span>Beli Paket Komposisi ({canvasItems.length} Item)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick View & AR Modals */}
      <ProductDetailModal
        product={quickViewState?.product ?? null}
        initialVariant={quickViewState?.variant}
        isOpen={quickViewState !== null}
        onClose={() => setQuickViewState(null)}
        onOpenAR={(prod, variant) => {
          setQuickViewState(null);
          setArState({ product: prod, variant });
        }}
      />

      <ARViewerDynamic
        product={arState?.product ?? null}
        initialVariant={arState?.variant}
        isOpen={arState !== null}
        onClose={() => setArState(null)}
      />
    </div>
  );
}
