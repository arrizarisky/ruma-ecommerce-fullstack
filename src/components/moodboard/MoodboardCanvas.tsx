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
  Maximize2,
  Menu,
  Minimize2,
  Move,
  Plus,
  RotateCcw,
  RotateCw,
  Save,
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
import {
  MoodboardCatalogContent,
  MoodboardCatalogDrawer,
} from './MoodboardCatalogDrawer';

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

type ScreenOrientationWithLock = ScreenOrientation & {
  lock?: (orientation: 'landscape' | 'portrait' | 'any') => Promise<void>;
  unlock?: () => void;
};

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
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasScrollRef = useRef<HTMLDivElement>(null);
  const wasDraggingRef = useRef(false);
  const suppressFullscreenChangeRef = useRef(false);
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
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isCssLandscapeFallback, setIsCssLandscapeFallback] =
    useState<boolean>(false);
  const [isCatalogDrawerOpen, setIsCatalogDrawerOpen] = useState<boolean>(false);
  const [canvasZoom, setCanvasZoom] = useState<number>(1);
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

  const unlockScreenOrientation = useCallback(() => {
    try {
      const orientation = screen.orientation as
        | ScreenOrientationWithLock
        | undefined;
      orientation?.unlock?.();
    } catch {
      // Ignore if screen.orientation.unlock is unsupported
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    let nativeLandscapeLocked = false;

    try {
      if (!document.fullscreenElement) {
        if (typeof containerRef.current?.requestFullscreen === 'function') {
          await containerRef.current.requestFullscreen();
        } else if (
          typeof document.documentElement.requestFullscreen === 'function'
        ) {
          await document.documentElement.requestFullscreen();
        }
      }

      const orientation = screen.orientation as
        | ScreenOrientationWithLock
        | undefined;
      if (typeof orientation?.lock === 'function') {
        await orientation.lock('landscape');
        nativeLandscapeLocked = true;
      }
    } catch {
      nativeLandscapeLocked = false;
    }

    const isPortraitMobile =
      typeof window !== 'undefined' &&
      window.innerWidth < 768 &&
      window.innerHeight > window.innerWidth;

    const shouldUseCssFallback = !nativeLandscapeLocked && isPortraitMobile;

    if (shouldUseCssFallback && document.fullscreenElement) {
      // Exit native :fullscreen layer before CSS 90deg rotation so UA :fullscreen
      // width/max-width: 100% and black ::backdrop do not cut the rotated canvas in half.
      suppressFullscreenChangeRef.current = true;
      try {
        if (typeof document.exitFullscreen === 'function') {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore if already exited
      } finally {
        setTimeout(() => {
          suppressFullscreenChangeRef.current = false;
        }, 150);
      }
    }

    setIsCssLandscapeFallback(shouldUseCssFallback);
  }, []);

  const exitFullscreen = useCallback(async () => {
    suppressFullscreenChangeRef.current = false;
    setIsFullscreen(false);
    setIsCssLandscapeFallback(false);
    setIsCatalogDrawerOpen(false);
    unlockScreenOrientation();

    if (
      document.fullscreenElement &&
      typeof document.exitFullscreen === 'function'
    ) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore if fullscreen already exited
      }
    }
  }, [unlockScreenOrientation]);

  // Sync state when user exits native fullscreen via hardware/browser controls
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (suppressFullscreenChangeRef.current) return;
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setIsCssLandscapeFallback(false);
        setIsCatalogDrawerOpen(false);
        unlockScreenOrientation();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [unlockScreenOrientation]);

  // Prevent double rotation if user physically rotates device while CSS fallback is active
  useEffect(() => {
    if (!isCssLandscapeFallback) return;

    const handleResize = () => {
      if (window.innerWidth >= 768 || window.innerWidth >= window.innerHeight) {
        setIsCssLandscapeFallback(false);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isCssLandscapeFallback]);

  // Ensure orientation lock & native fullscreen are released on unmount
  useEffect(() => {
    return () => {
      unlockScreenOrientation();
      if (
        typeof document !== 'undefined' &&
        document.fullscreenElement &&
        typeof document.exitFullscreen === 'function'
      ) {
        void document.exitFullscreen().catch(() => undefined);
      }
    };
  }, [unlockScreenOrientation]);

  // Lock body scroll & handle Escape in fullscreen studio or drawer mode
  useEffect(() => {
    if (!isFullscreen && !isCatalogDrawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (quickViewState || arState) return;
      if (isCatalogDrawerOpen) {
        setIsCatalogDrawerOpen(false);
        return;
      }
      if (isFullscreen) {
        void exitFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isFullscreen,
    isCatalogDrawerOpen,
    quickViewState,
    arState,
    exitFullscreen,
  ]);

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
    (product: CatalogProduct, rawX: number, rawY: number): boolean => {
      if (canvasItems.length >= MAX_MOODBOARD_ITEMS) {
        showToast(
          `Maksimal ${MAX_MOODBOARD_ITEMS} furnitur dalam satu kanvas moodboard.`,
          'error'
        );
        return false;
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
      return true;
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
    const localClientX = isCssLandscapeFallback
      ? e.clientY - rect.top
      : e.clientX - rect.left;
    const localClientY = isCssLandscapeFallback
      ? rect.right - e.clientX
      : e.clientY - rect.top;
    let rawX = localClientX / canvasZoom - cardWidth / 2;
    let rawY = localClientY / canvasZoom - cardHeight / 2;
    rawX = Math.max(10, Math.min(canvasEl.clientWidth - cardWidth - 10, rawX));
    rawY = Math.max(10, Math.min(canvasEl.clientHeight - cardHeight - 10, rawY));

    addProductAtCoords(productToAdd, rawX, rawY);
    setDraggedSidebarProduct(null);
  };

  const handleAddProductClick = (product: CatalogProduct) => {
    const canvasEl = canvasRef.current;
    const scrollEl = canvasScrollRef.current;
    const cardW = 176;
    const cardH = 180;

    const visibleCenterX = scrollEl
      ? (scrollEl.scrollLeft + scrollEl.clientWidth / 2) / canvasZoom
      : canvasEl
        ? canvasEl.clientWidth / 2
        : 340;
    const visibleCenterY = scrollEl
      ? (scrollEl.scrollTop + scrollEl.clientHeight / 2) / canvasZoom
      : canvasEl
        ? canvasEl.clientHeight / 2
        : 260;

    const step = canvasItems.length;
    const staggerOffsets = [
      { dx: 0, dy: 0 },
      { dx: 36, dy: -28 },
      { dx: -36, dy: 28 },
      { dx: 48, dy: 32 },
      { dx: -48, dy: -28 },
    ];
    const offset = staggerOffsets[step % staggerOffsets.length];
    const maxW = canvasEl ? Math.max(20, canvasEl.clientWidth - cardW - 12) : 600;
    const maxH = canvasEl ? Math.max(20, canvasEl.clientHeight - cardH - 12) : 450;

    const targetX = Math.max(
      12,
      Math.min(maxW, visibleCenterX - cardW / 2 + offset.dx)
    );
    const targetY = Math.max(
      12,
      Math.min(maxH, visibleCenterY - cardH / 2 + offset.dy)
    );

    if (addProductAtCoords(product, targetX, targetY)) {
      showToast(`${product.name} dimuat ke tengah kanvas.`);
    }
  };

  const handleCanvasZoom = (delta: number) => {
    setCanvasZoom((prev) =>
      Math.max(0.7, Math.min(1.4, Number((prev + delta).toFixed(2))))
    );
  };

  const handleBuyBundle = async () => {
    const validItems = canvasItems
      .filter((item) => item.variant.stock > 0)
      .map((item) => ({
        variantId: item.variant.id,
        quantity: 1,
        includeAssembly: false,
        productName: item.product.name,
      }));
    if (validItems.length === 0) {
      showToast('Stok seluruh furnitur di kanvas sedang habis.', 'error');
      return;
    }
    if (isFullscreen) {
      await exitFullscreen();
    }
    await addItemsBatch(validItems, {
      label: `Paket komposisi (${validItems.length} furnitur)`,
      redirectToCart: true,
    });
  };

  // --- Pointer Drag on Canvas ---
  const handleItemPointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    item: HydratedCanvasItem
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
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
      const rawDeltaX = e.clientX - activeItemDrag.startX;
      const rawDeltaY = e.clientY - activeItemDrag.startY;
      const canvasDeltaX = isCssLandscapeFallback ? rawDeltaY : rawDeltaX;
      const canvasDeltaY = isCssLandscapeFallback ? -rawDeltaX : rawDeltaY;
      const dx = canvasDeltaX / canvasZoom;
      const dy = canvasDeltaY / canvasZoom;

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
      const cardEl = canvasEl?.querySelector<HTMLElement>(
        `[data-canvas-item="${activeItemDrag.instanceId}"]`
      );
      const cardW = cardEl ? cardEl.offsetWidth : 176;
      const cardH = cardEl ? cardEl.offsetHeight : 185;
      const maxWidth = canvasEl ? Math.max(20, canvasEl.clientWidth - cardW - 8) : 700;
      const maxHeight = canvasEl ? Math.max(20, canvasEl.clientHeight - cardH - 8) : 450;

      let newX = Math.max(8, Math.min(maxWidth, activeItemDrag.origX + dx));
      let newY = Math.max(8, Math.min(maxHeight, activeItemDrag.origY + dy));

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
  }, [
    activeItemDrag,
    applyCanvasChange,
    canvasZoom,
    isCssLandscapeFallback,
    nextZIndex,
    snapToGrid,
  ]);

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
    <div className="max-w-[1600px] mx-auto px-2.5 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
      {/* Header Banner + DB Controls */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#F3F4F6] space-y-3 sm:space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-[11px] sm:text-xs font-bold">
                <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#97A87A]" />
                <span>Studio Moodboard 2D Interaktif</span>
              </div>
              {isAuthenticated ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#1A241E] text-[11px] sm:text-xs font-bold">
                  <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#DB9558]" />
                  <span>
                    {hasUnsavedChanges
                      ? 'Perubahan belum disimpan'
                      : activeMoodboardId
                        ? 'Tersinkronisasi dengan Database'
                        : 'Siap disimpan ke akun Anda'}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] text-[11px] sm:text-xs font-bold">
                  <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#DB9558]" />
                  <span>Mode Tamu — Masuk untuk Menyimpan</span>
                </div>
              )}
            </div>

            <h1 className="text-lg sm:text-2xl font-extrabold text-[#1A241E] tracking-tight leading-tight">
              Drag &amp; Drop Furnitur ke Denah Ruangan
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed line-clamp-2 sm:line-clamp-none">
              Tarik produk nyata dari katalog RUMA ke dalam kanvas. Geser posisi
              dengan magnet grid, putar sudut, ganti warna varian, lalu simpan
              desain Anda ke akun.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetCanvas}
              className="px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-semibold text-[#6B7280] hover:text-[#DC2626] hover:bg-[#DC2626]/10 border border-[#E5E7EB] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Denah</span>
            </button>

            <button
              type="button"
              onClick={() => setSnapToGrid((prev) => !prev)}
              className={`px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                snapToGrid
                  ? 'bg-[#97A87A] text-white border-[#97A87A] shadow-xs'
                  : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#FCFBF8]'
              }`}
            >
              <Magnet className="w-3.5 h-3.5" />
              <span>Magnet 20cm: {snapToGrid ? 'Aktif' : 'Bebas'}</span>
            </button>

            <div className="flex items-center gap-1 bg-[#F3F4F6] p-1 rounded-xl sm:rounded-2xl border border-[#F3F4F6]">
              {(['kos', 'studio', 'free'] as RoomPresetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setRoomPreset(key);
                    setHasUnsavedChanges(true);
                  }}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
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
        <div className="pt-3 sm:pt-4 border-t border-[#F3F4F6] flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            {isAuthenticated && savedMoodboards.length > 0 && (
              <select
                aria-label="Pilih moodboard tersimpan"
                value={activeMoodboardId ?? ''}
                onChange={(e) => handleSelectSavedBoard(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#1A241E] cursor-pointer max-w-[220px]"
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
              className="flex-1 min-w-[160px] max-w-xs px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
            />

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleNewBoard}
                className="px-3 py-2 rounded-xl border border-[#E5E7EB] hover:bg-[#FCFBF8] text-xs font-semibold text-[#1A241E] flex items-center gap-1.5 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#DB9558]" />
                <span>Moodboard Baru</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && activeMoodboardId && (
              <button
                type="button"
                onClick={() => void handleDeleteActiveMoodboard()}
                disabled={isDeleting}
                className="px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
              className="flex-1 md:flex-none px-4 sm:px-5 py-2 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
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

      {/* Main Workspace (Normal vs Native Fullscreen vs CSS Landscape Fallback) */}
      <div
        ref={containerRef}
        className={
          isFullscreen
            ? isCssLandscapeFallback
              ? 'fixed top-0 left-0 z-40 w-[100dvh] h-[100vw] origin-top-left translate-x-[100vw] rotate-90 bg-[#FAFAF7] flex flex-col overflow-hidden overscroll-none'
              : 'fixed inset-0 z-40 w-screen h-[100dvh] bg-[#FAFAF7] flex flex-col overflow-hidden overscroll-none'
            : ''
        }
      >
        {toast && (
          <div
            role="status"
            className={`fixed ${
              isFullscreen ? 'top-14 right-3 sm:right-6' : 'top-20 right-4 sm:right-8'
            } z-60 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs sm:text-sm font-semibold max-w-sm animate-in fade-in slide-in-from-top-3 duration-200 ${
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

        {/* Fullscreen Studio Top HUD */}
        {isFullscreen && (
          <div className="bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-2 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 shadow-xs overflow-x-auto no-scrollbar">
            {/* Left HUD: Hamburger Furnitur + Toggle Normal */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCatalogDrawerOpen(true)}
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 shadow-2xs cursor-pointer transition-colors whitespace-nowrap"
                aria-label="Buka Koleksi Furnitur"
              >
                <Menu className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DB9558]" />
                <span>Furnitur</span>
              </button>

              <button
                type="button"
                onClick={() => void exitFullscreen()}
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#FCF9EA] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#1A241E] text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                title="Kembali ke Tampilan Normal (Esc)"
                aria-label="Kembali ke Mode Normal"
              >
                <Minimize2 className="w-3.5 h-3.5 text-[#DB9558]" />
                <span>Normal</span>
              </button>
            </div>

            {/* Center HUD: Preset Ukuran Ruangan, Magnet & Zoom */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 bg-[#F3F4F6] p-0.5 rounded-xl">
                {(['kos', 'studio', 'free'] as RoomPresetKey[]).map((key) => (
                  <button
                    key={`hud-${key}`}
                    type="button"
                    onClick={() => {
                      setRoomPreset(key);
                      setHasUnsavedChanges(true);
                    }}
                    className={`px-1.5 sm:px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      roomPreset === key
                        ? 'bg-[#1A241E] text-white shadow-2xs'
                        : 'text-[#4B5563] hover:text-[#1A241E]'
                    }`}
                  >
                    {ROOM_PRESETS[key].label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSnapToGrid((prev) => !prev)}
                className={`px-1.5 sm:px-2 py-1 rounded-xl text-[10px] sm:text-[11px] font-semibold flex items-center gap-1 cursor-pointer border whitespace-nowrap ${
                  snapToGrid
                    ? 'bg-[#97A87A] text-white border-[#97A87A]'
                    : 'bg-white text-[#4B5563] border-[#E5E7EB]'
                }`}
                title="Toggle Magnet Grid 20cm"
                aria-label="Toggle Magnet Grid"
              >
                <Magnet className="w-3 h-3" />
                <span className="hidden md:inline">Grid</span>
              </button>

              <div className="flex items-center gap-0.5 bg-[#F3F4F6] p-0.5 rounded-xl border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => handleCanvasZoom(-0.1)}
                  disabled={canvasZoom <= 0.7}
                  aria-label="Perkecil Zoom Kanvas"
                  className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ZoomOut className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasZoom(1)}
                  className="px-1 sm:px-1.5 text-[10px] sm:text-[11px] font-mono font-bold text-[#1A241E] cursor-pointer"
                  title="Reset Zoom 100%"
                >
                  {Math.round(canvasZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => handleCanvasZoom(0.1)}
                  disabled={canvasZoom >= 1.4}
                  aria-label="Perbesar Zoom Kanvas"
                  className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ZoomIn className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            </div>

            {/* Right HUD: Ringkasan Harga, Simpan & Beli Paket */}
            <div className="flex items-center gap-1 sm:gap-2 ml-auto shrink-0">
              <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] text-[11px] whitespace-nowrap">
                <span className="text-[#6B7280] font-medium">
                  {canvasItems.length} item • {totalAreaM2.toFixed(1)}m²
                </span>
                <span className="font-extrabold text-[#DB9558]">
                  {formatRupiah(totalPrice)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => void handleSaveMoodboard()}
                disabled={isSaving}
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-white hover:bg-[#FCFBF8] border border-[#E5E7EB] text-[#1A241E] text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5 text-[#DB9558]" />
                )}
                <span>{isSaving ? 'Simpan...' : 'Simpan'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleBuyBundle()}
                disabled={canvasItems.length === 0}
                className="px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#DB9558]" />
                <span className="hidden md:inline">Beli Paket</span>
                <span className="md:hidden">Beli</span>
              </button>
            </div>
          </div>
        )}

        <div
          className={
            isFullscreen
              ? 'flex-1 min-h-0 flex flex-col p-2 sm:p-3 overflow-hidden'
              : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] gap-4 sm:gap-5 xl:gap-6 items-start max-w-[1600px] mx-auto'
          }
        >
          {/* Left / Fullscreen: Spacious Interactive Canvas */}
          <div
            id="moodboard-canvas-panel"
            className={
              isFullscreen
                ? 'bg-white rounded-2xl border border-[#E5E7EB] shadow-xs p-2 sm:p-3 flex flex-col flex-1 min-h-0'
                : 'bg-white rounded-2xl sm:rounded-3xl border border-[#F3F4F6] shadow-xs p-3 sm:p-5 flex flex-col min-w-0'
            }
          >
            {!isFullscreen && (
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-3 border-b border-[#F3F4F6] text-xs">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span className="font-bold text-[#1A241E] flex items-center gap-1.5 text-xs sm:text-sm">
                    <Move className="w-4 h-4 text-[#97A87A]" />
                    <span>
                      {canvasItems.length}/{MAX_MOODBOARD_ITEMS} Furnitur
                    </span>
                  </span>
                  <span className="text-[#D1D5DB]">|</span>
                  <span className="text-[#6B7280] text-[11px] sm:text-xs">
                    Tapak:{' '}
                    <strong className="text-[#1A241E] font-mono text-xs sm:text-sm">
                      {totalAreaM2.toFixed(2)} m²
                    </strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {/* Zoom Controls */}
                  <div className="flex items-center gap-0.5 bg-[#F3F4F6] p-0.5 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleCanvasZoom(-0.1)}
                      disabled={canvasZoom <= 0.7}
                      aria-label="Perkecil Zoom Kanvas"
                      className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCanvasZoom(1)}
                      className="px-1.5 text-[11px] font-mono font-bold text-[#1A241E] cursor-pointer"
                      title="Reset Zoom 100%"
                    >
                      {Math.round(canvasZoom * 100)}%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCanvasZoom(0.1)}
                      disabled={canvasZoom >= 1.4}
                      aria-label="Perbesar Zoom Kanvas"
                      className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetCanvas}
                    className="px-2 py-1.5 text-[11px] sm:text-xs text-[#4B5563] hover:text-[#1A241E] hover:bg-[#F3F4F6] rounded-xl transition-colors flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tata Ulang</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      applyCanvasChange(() => []);
                      setSelectedItemId(null);
                    }}
                    className="px-2 py-1.5 text-[11px] sm:text-xs text-[#DC2626] hover:bg-red-50 rounded-xl transition-colors flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Bersihkan</span>
                  </button>

                  {/* Hamburger Furnitur Drawer Trigger (Mobile < 1024px) right next to Fullscreen */}
                  <button
                    type="button"
                    onClick={() => setIsCatalogDrawerOpen(true)}
                    className="inline-flex lg:hidden px-2.5 py-1.5 text-[11px] bg-[#1A241E] text-white rounded-xl items-center gap-1.5 font-bold cursor-pointer shadow-2xs"
                    aria-label="Buka Koleksi Furnitur"
                  >
                    <Menu className="w-3.5 h-3.5 text-[#DB9558]" />
                    <span>Furnitur</span>
                  </button>

                  {/* Fullscreen Toggle Button */}
                  <button
                    type="button"
                    onClick={() => void enterFullscreen()}
                    className="px-2.5 py-1.5 text-[11px] sm:text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer font-semibold border bg-[#FCFBF8] text-[#1A241E] border-[#E5E7EB] hover:bg-[#F3F4F6]"
                    title="Buka Mode Layar Penuh"
                    aria-label="Buka Mode Layar Penuh"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[#DB9558]" />
                    <span>Layar Penuh</span>
                  </button>
                </div>
              </div>
            )}

            {!isFullscreen && (
              <div className="py-2 px-3 bg-[#FCFBF8] rounded-xl sm:rounded-2xl border border-[#F3F4F6] mt-3 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#6B7280]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#97A87A] animate-pulse shrink-0" />
                  <span className="truncate sm:whitespace-normal">
                    <strong>Tarik &amp; Geser:</strong> Drag dari palet kanan ke
                    kanvas, atau tekan <strong>Layar Penuh</strong> untuk ruang
                    kerja bebas gangguan.
                  </span>
                </div>
                <span className="hidden sm:inline text-[11px] font-mono text-[#9CA3AF] shrink-0">
                  Grid = 20×20 cm
                </span>
              </div>
            )}

            {/* Scrollable Floorplan Stage Wrapper */}
            <div
              ref={canvasScrollRef}
              className={`${
                isFullscreen ? 'flex-1 min-h-0' : 'mt-3 h-[500px] sm:h-[620px] lg:h-[700px] xl:h-[740px]'
              } overflow-auto overscroll-contain rounded-2xl border transition-all ${
                isCanvasDragOver
                  ? 'border-2 border-dashed border-[#97A87A] ring-4 ring-[#97A87A]/15 bg-[#ECFDF5]/60'
                  : 'border-[#E5E7EB]'
              }`}
            >
              {/* Zoom Sizing Frame */}
              <div
                className={`relative ${
                  isFullscreen
                    ? 'min-w-[640px] md:min-w-full min-h-[420px] md:min-h-full'
                    : 'min-w-[680px] md:min-w-full min-h-full'
                }`}
                style={{
                  width: canvasZoom > 1 ? `${canvasZoom * 100}%` : '100%',
                  height: canvasZoom > 1 ? `${canvasZoom * 100}%` : '100%',
                }}
              >
                {/* Canvas Area */}
                <div
                  ref={canvasRef}
                  onDragOver={handleCanvasDragOver}
                  onDragLeave={handleCanvasDragLeave}
                  onDrop={handleCanvasDrop}
                  onClick={() => setSelectedItemId(null)}
                  className="relative bg-[#FAFAF7] overflow-hidden select-none"
                  style={{
                    width: `${100 / canvasZoom}%`,
                    height: `${100 / canvasZoom}%`,
                    transform: `scale(${canvasZoom})`,
                    transformOrigin: 'top left',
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
                  <div className="absolute inset-6 sm:inset-8 border-2 border-dashed border-[#97A87A]/60 rounded-2xl pointer-events-none flex items-start justify-end p-2.5 sm:p-3">
                    <span className="text-[11px] sm:text-xs font-bold text-[#047857] bg-white/95 px-2.5 sm:px-3 py-1 rounded-xl shadow-xs border border-[#D1FAE5]">
                      Batas Kamar Kos 3 × 3 m (9 m²)
                    </span>
                  </div>
                )}
                {roomPreset === 'studio' && (
                  <div className="absolute inset-4 sm:inset-5 border-2 border-dashed border-[#DB9558]/60 rounded-2xl pointer-events-none flex items-start justify-end p-2.5 sm:p-3">
                    <span className="text-[11px] sm:text-xs font-bold text-[#DB9558] bg-white/95 px-2.5 sm:px-3 py-1 rounded-xl shadow-xs border border-[#FDE68A]">
                      Batas Apartemen Studio 3.5 × 6 m (21 m²)
                    </span>
                  </div>
                )}

                {canvasItems.map((item) => {
                  const isSelected = selectedItemId === item.instanceId;
                  const isBeingDragged =
                    activeItemDrag?.instanceId === item.instanceId;
                  const showToolbarBelow = item.y < 58;
                  const alignToolbarLeft = item.x < 40;

                  return (
                    <div
                      key={item.instanceId}
                      data-canvas-item={item.instanceId}
                      onPointerDown={(e) => handleItemPointerDown(e, item)}
                      onClick={(e) => handleItemClick(e, item)}
                      className={`absolute touch-none select-none transition-shadow ${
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
                        className={`bg-white p-2 sm:p-2.5 rounded-2xl border transition-all w-36 sm:w-44 lg:w-48 ${
                          isSelected
                            ? 'border-[#DB9558] ring-3 ring-[#DB9558]/25 shadow-xl'
                            : 'border-[#F3F4F6] shadow-md hover:border-[#97A87A]/50'
                        }`}
                      >
                        <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-[#F3F4F6] mb-1.5 sm:mb-2">
                          <ImageWithSkeleton
                            src={item.variant.imageUrl}
                            alt={item.product.name}
                            objectFit="cover"
                            sizes="192px"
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
                            className="text-[11px] sm:text-xs font-bold text-[#1A241E] truncate"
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
                            <span className="text-[11px] sm:text-xs font-extrabold text-[#DB9558]">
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
                            className={`absolute ${
                              showToolbarBelow ? 'top-full mt-2' : '-top-12'
                            } ${
                              alignToolbarLeft
                                ? 'left-0'
                                : 'left-1/2 -translate-x-1/2'
                            } bg-[#1A241E] text-white rounded-xl p-1.5 flex items-center gap-1.5 shadow-2xl z-50 border border-white/10`}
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
              </div>
            </div>

            {!isFullscreen && (
              <div className="mt-3 pt-3 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B7280]">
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
            )}
          </div>

          {/* Right Column (Normal Mode): Desktop Static Palette + Composition Summary */}
          {!isFullscreen && (
            <div id="moodboard-palette" className="space-y-4 sm:space-y-5 min-w-0">
              <div className="hidden lg:flex lg:flex-col bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#F3F4F6] shadow-xs space-y-3.5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-sm sm:text-base text-[#1A241E] flex items-center gap-2">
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

                <MoodboardCatalogContent
                  products={filteredSidebarProducts}
                  categories={sidebarCategories}
                  searchQuery={sidebarSearch}
                  onSearchChange={setSidebarSearch}
                  selectedCategory={sidebarCategory}
                  onSelectCategory={setSidebarCategory}
                  onDragStartProduct={handleSidebarDragStart}
                  onDragEndProduct={handleSidebarDragEnd}
                  onAddProduct={handleAddProductClick}
                  listMaxHeightClass="max-h-[480px] xl:max-h-[520px]"
                />
              </div>

              <div className="bg-[#FCFBF8] p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#F3F4F6] space-y-3.5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#1A241E] mb-1">
                    <Sparkles className="w-4 h-4 text-[#DB9558]" />
                    <span>Ringkasan Komposisi Ruangan</span>
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    Estimasi total investasi seluruh furnitur yang sedang Anda
                    tata di kanvas.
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
                  onClick={() => void handleBuyBundle()}
                  disabled={canvasItems.length === 0}
                  className="w-full py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm bg-[#1A241E] hover:bg-[#1A241E]/90 text-white transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-4 h-4 text-[#DB9558]" />
                  <span>Beli Paket Komposisi ({canvasItems.length} Item)</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Slide-Over Hamburger Catalog Drawer (Inside containerRef for Native Fullscreen & iOS CSS Rotation) */}
        <MoodboardCatalogDrawer
          isOpen={isCatalogDrawerOpen}
          onClose={() => setIsCatalogDrawerOpen(false)}
          products={filteredSidebarProducts}
          categories={sidebarCategories}
          searchQuery={sidebarSearch}
          onSearchChange={setSidebarSearch}
          selectedCategory={sidebarCategory}
          onSelectCategory={setSidebarCategory}
          onDragStartProduct={handleSidebarDragStart}
          onDragEndProduct={handleSidebarDragEnd}
          onAddProduct={handleAddProductClick}
          canvasCount={canvasItems.length}
          maxItems={MAX_MOODBOARD_ITEMS}
          isDraggingProduct={draggedSidebarProduct !== null}
        />

        {/* Quick View & AR Modals (Inside containerRef for Native Fullscreen & iOS CSS Rotation) */}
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
    </div>
  );
}
