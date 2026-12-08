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
  AlertInfoIcon,
  CartBagIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  EyeQuickViewIcon,
  FolderPlusIcon,
  InfoCircleIcon,
  LayersIcon,
  LockPrivacyIcon,
  MagnetIcon,
  MaximizeIcon,
  MenuHamburgerIcon,
  MinimizeIcon,
  MoveIcon,
  PlusIcon,
  RotateCcwIcon,
  RotateCwIcon,
  RulerDimensionIcon,
  SaveIcon,
  SparkleBadgeIcon,
  SpinnerIcon,
  TrashDeleteIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '@/components/ui/RumaIcons';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { ARViewerDynamic } from '@/components/product/ARViewerDynamic';
import { ProductDetailModal } from '@/components/product/ProductDetailModal';
import { formatRupiah } from '@/lib/formatters';
import {
  clampNodeToFloorplan,
  computeFloorplanGeometry,
  DEFAULT_FLOORPLAN_CONFIG,
  extractFloorplanFromMoodboard,
  inferPresetKeyFromFloorplan,
  mapClientPointToLocal,
  mapPointerDeltaToCanvas,
  normalizeFloorplanConfig,
  ROOM_PRESETS,
  snapCm,
  type FloorplanGeometry,
} from '@/lib/moodboard/floorplan';
import { MAX_MOODBOARD_ITEMS } from '@/lib/validators/moodboard';
import type {
  CatalogProduct,
  CatalogVariant,
  MoodboardCanvasNode,
  MoodboardFloorplanConfig,
  UserMoodboard,
} from '@/types/catalog';
import {
  MoodboardCatalogContent,
  MoodboardCatalogDrawer,
} from './MoodboardCatalogDrawer';
import { MoodboardFloorplanDrawer } from './MoodboardFloorplanDrawer';
import {
  MoodboardFloorplanSurface,
  type WallHandleKind,
} from './MoodboardFloorplanSurface';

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

interface ActiveWallDragSnapshot {
  handle: WallHandleKind;
  lockedPxPerCm: number;
  lockedOffsetX: number;
  lockedOffsetY: number;
  lockedStageW: number;
  lockedStageH: number;
}

type ScreenOrientationWithLock = ScreenOrientation & {
  lock?: (orientation: 'landscape' | 'portrait' | 'any') => Promise<void>;
  unlock?: () => void;
};

function clampItemsList(
  items: HydratedCanvasItem[],
  config: MoodboardFloorplanConfig,
  geometry?: FloorplanGeometry
): HydratedCanvasItem[] {
  const geo = geometry ?? computeFloorplanGeometry(config);
  let changed = false;
  const next = items.map((item) => {
    const clamped = clampNodeToFloorplan(
      {
        x: item.x,
        y: item.y,
        lengthCm: item.variant.lengthCm,
        widthCm: item.variant.widthCm,
        scale: item.scale,
        rotation: item.rotation,
      },
      config,
      geo
    );
    if (clamped.x !== item.x || clamped.y !== item.y) {
      changed = true;
      return { ...item, x: clamped.x, y: clamped.y };
    }
    return item;
  });
  return changed ? next : items;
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
        x: 20,
        y: 20,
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
        x: 160,
        y: 40,
        scale: 1,
        rotation: 0,
        zIndex: 11,
      });
    }
    return clampItemsList(items, DEFAULT_FLOORPLAN_CONFIG);
  }

  const slots = [
    { product: products[0], x: 20, y: 20, scale: 1, zIndex: 10 },
    { product: products[1] ?? products[0], x: 140, y: 20, scale: 1, zIndex: 11 },
    {
      product: products[5] ?? products[2] ?? products[0],
      x: 20,
      y: 160,
      scale: 1,
      zIndex: 12,
    },
  ];

  const rawItems = slots.map((slot, index) => ({
    instanceId: `mb-init-${index + 1}`,
    product: slot.product,
    variant: slot.product.defaultVariant,
    x: slot.x,
    y: slot.y,
    scale: slot.scale,
    rotation: 0,
    zIndex: slot.zIndex,
  }));

  return clampItemsList(rawItems, DEFAULT_FLOORPLAN_CONFIG);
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
  const floorRef = useRef<HTMLDivElement>(null);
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

  const initialFloorplan = useMemo(
    () =>
      firstSavedBoard
        ? extractFloorplanFromMoodboard(firstSavedBoard)
        : DEFAULT_FLOORPLAN_CONFIG,
    [firstSavedBoard]
  );

  const [activeMoodboardId, setActiveMoodboardId] = useState<string | null>(
    firstSavedBoard?.id ?? null
  );
  const [boardTitle, setBoardTitle] = useState<string>(
    firstSavedBoard?.title ?? 'Denah Ruangan Saya'
  );
  const [floorplan, setFloorplan] =
    useState<MoodboardFloorplanConfig>(initialFloorplan);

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
      ? clampItemsList(
          hydrateNodes(firstSavedBoard.canvasState, productsById),
          initialFloorplan
        )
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
  const [isFloorplanDrawerOpen, setIsFloorplanDrawerOpen] =
    useState<boolean>(false);
  const [canvasZoom, setCanvasZoom] = useState<number>(1);
  const [nextZIndex, setNextZIndex] = useState<number>(30);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Viewport stage size measured via ResizeObserver for proportional fit-to-stage scale
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 760,
    height: 600,
  });

  // Save/Delete async state
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sidebar search & category filter
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sidebarCategory, setSidebarCategory] = useState<string>('Semua');

  // Drag state (refs hold high-frequency coordinates so mobile drag stays 60fps)
  const [draggedSidebarProduct, setDraggedSidebarProduct] =
    useState<CatalogProduct | null>(null);
  const [isCanvasDragOver, setIsCanvasDragOver] = useState(false);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);
  const [activeWallDrag, setActiveWallDrag] =
    useState<ActiveWallDragSnapshot | null>(null);

  const floorplanRef = useRef(floorplan);
  const nextZIndexRef = useRef(nextZIndex);

  // Modals & notifications
  const [quickViewState, setQuickViewState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);
  const [arState, setArState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);

  // --- Memoized Floorplan Geometry & Proportional Stage Layout ---
  const floorGeometry = useMemo(
    () => computeFloorplanGeometry(floorplan),
    [floorplan]
  );
  const floorGeometryRef = useRef(floorGeometry);

  useEffect(() => {
    floorplanRef.current = floorplan;
    floorGeometryRef.current = floorGeometry;
  }, [floorplan, floorGeometry]);

  useEffect(() => {
    nextZIndexRef.current = nextZIndex;
  }, [nextZIndex]);

  const activePresetKey = useMemo(
    () => inferPresetKeyFromFloorplan(floorplan),
    [floorplan]
  );

  const stageLayout = useMemo(() => {
    const padX = isFullscreen ? 44 : 52;
    const padY = isFullscreen ? 42 : 52;
    const availW = Math.max(180, stageSize.width - padX * 2);
    const availH = Math.max(160, stageSize.height - padY * 2);
    const basePxPerCm = Math.min(
      availW / floorplan.widthCm,
      availH / floorplan.lengthCm
    );
    const pxPerCm = activeWallDrag
      ? activeWallDrag.lockedPxPerCm
      : basePxPerCm * canvasZoom;
    const floorPxW = Math.round(floorplan.widthCm * pxPerCm);
    const floorPxH = Math.round(floorplan.lengthCm * pxPerCm);
    const stagePxW = activeWallDrag
      ? Math.max(activeWallDrag.lockedStageW, floorPxW + padX * 2)
      : Math.max(stageSize.width, floorPxW + padX * 2);
    const stagePxH = activeWallDrag
      ? Math.max(activeWallDrag.lockedStageH, floorPxH + padY * 2)
      : Math.max(stageSize.height, floorPxH + padY * 2);
    const floorOffsetX = activeWallDrag
      ? activeWallDrag.lockedOffsetX
      : Math.max(padX, Math.round((stagePxW - floorPxW) / 2));
    const floorOffsetY = activeWallDrag
      ? activeWallDrag.lockedOffsetY
      : Math.max(padY, Math.round((stagePxH - floorPxH) / 2));

    return {
      pxPerCm,
      floorPxW,
      floorPxH,
      stagePxW,
      stagePxH,
      floorOffsetX,
      floorOffsetY,
    };
  }, [
    activeWallDrag,
    canvasZoom,
    floorplan.lengthCm,
    floorplan.widthCm,
    isFullscreen,
    stageSize.height,
    stageSize.width,
  ]);

  // Measure scrollable stage container cleanly via ResizeObserver
  useEffect(() => {
    const el = canvasScrollRef.current;
    if (!el) return;

    const updateSize = () => {
      const nextW = Math.round(el.clientWidth);
      const nextH = Math.round(el.clientHeight);
      if (nextW > 0 && nextH > 0) {
        setStageSize((prev) =>
          prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH }
        );
      }
    };

    updateSize();
    const observer = new ResizeObserver(() => {
      updateSize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [isFullscreen, isCssLandscapeFallback]);

  // --- Fullscreen & Orientation Lock (Preserved Intact) ---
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
    setIsFloorplanDrawerOpen(false);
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

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (suppressFullscreenChangeRef.current) return;
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setIsCssLandscapeFallback(false);
        setIsCatalogDrawerOpen(false);
        setIsFloorplanDrawerOpen(false);
        unlockScreenOrientation();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [unlockScreenOrientation]);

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

  // Lock body scroll & handle Escape in fullscreen studio or drawer modes
  useEffect(() => {
    if (!isFullscreen && !isCatalogDrawerOpen && !isFloorplanDrawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (quickViewState || arState) return;
      if (isFloorplanDrawerOpen) {
        setIsFloorplanDrawerOpen(false);
        return;
      }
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
    isFloorplanDrawerOpen,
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
          sum +
          (item.variant.lengthCm *
            item.variant.widthCm *
            item.scale *
            item.scale) /
            10000,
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

  // Unified floorplan config updater with automatic furniture clamping
  const applyFloorplanUpdate = useCallback(
    (patch: Partial<MoodboardFloorplanConfig>, markDirty = true) => {
      const prev = floorplanRef.current;
      const next = normalizeFloorplanConfig({ ...prev, ...patch });

      if (
        next.widthCm === prev.widthCm &&
        next.lengthCm === prev.lengthCm &&
        next.shape === prev.shape &&
        next.cutoutCorner === prev.cutoutCorner &&
        next.cutoutWidthCm === prev.cutoutWidthCm &&
        next.cutoutLengthCm === prev.cutoutLengthCm
      ) {
        return;
      }

      floorplanRef.current = next;
      const nextGeo = computeFloorplanGeometry(next);
      floorGeometryRef.current = nextGeo;

      setFloorplan(next);
      setCanvasItems((curr) => clampItemsList(curr, next, nextGeo));
      if (markDirty) {
        setHasUnsavedChanges(true);
      }
    },
    []
  );

  const handleApplyPreset = useCallback(
    (widthCm: number, lengthCm: number) => {
      applyFloorplanUpdate({
        widthCm,
        lengthCm,
        shape: 'rectangle',
      });
    },
    [applyFloorplanUpdate]
  );

  const openCatalogDrawer = useCallback(() => {
    setIsFloorplanDrawerOpen(false);
    setIsCatalogDrawerOpen(true);
  }, []);

  const openFloorplanDrawer = useCallback(() => {
    setIsCatalogDrawerOpen(false);
    setIsFloorplanDrawerOpen(true);
  }, []);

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

  const addProductAtCmCoords = useCallback(
    (product: CatalogProduct, rawXCm: number, rawYCm: number): boolean => {
      if (canvasItems.length >= MAX_MOODBOARD_ITEMS) {
        showToast(
          `Maksimal ${MAX_MOODBOARD_ITEMS} furnitur dalam satu kanvas moodboard.`,
          'error'
        );
        return false;
      }

      const variant = product.defaultVariant;
      const snappedX = snapToGrid ? snapCm(rawXCm, 20) : Math.round(rawXCm);
      const snappedY = snapToGrid ? snapCm(rawYCm, 20) : Math.round(rawYCm);

      const clamped = clampNodeToFloorplan(
        {
          x: snappedX,
          y: snappedY,
          lengthCm: variant.lengthCm,
          widthCm: variant.widthCm,
          scale: 1,
          rotation: 0,
        },
        floorplanRef.current,
        floorGeometryRef.current
      );

      const seq = instanceCounterRef.current++;
      const instanceId = `mb-item-${seq}`;
      const z = nextZIndexRef.current;

      const newItem: HydratedCanvasItem = {
        instanceId,
        product,
        variant,
        x: clamped.x,
        y: clamped.y,
        scale: 1,
        rotation: 0,
        zIndex: z,
      };

      setNextZIndex((curr) => curr + 1);
      applyCanvasChange((prev) => [...prev, newItem]);
      setSelectedItemId(instanceId);
      return true;
    },
    [applyCanvasChange, canvasItems.length, showToast, snapToGrid]
  );

  const handleCanvasDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsCanvasDragOver(false);

    const floorEl = floorRef.current;
    if (!floorEl) return;

    const productId = e.dataTransfer.getData('text/plain');
    const productToAdd =
      draggedSidebarProduct ?? productsById.get(productId) ?? null;

    if (!productToAdd) return;

    const rect = floorEl.getBoundingClientRect();
    const { localX, localY } = mapClientPointToLocal(
      e.clientX,
      e.clientY,
      rect,
      isCssLandscapeFallback
    );

    const dropCmX =
      localX / stageLayout.pxPerCm - productToAdd.defaultVariant.lengthCm / 2;
    const dropCmY =
      localY / stageLayout.pxPerCm - productToAdd.defaultVariant.widthCm / 2;

    addProductAtCmCoords(productToAdd, dropCmX, dropCmY);
    setDraggedSidebarProduct(null);
  };

  const handleAddProductClick = (product: CatalogProduct) => {
    const step = canvasItems.length;
    const staggerOffsetsCm = [
      { dx: 0, dy: 0 },
      { dx: 20, dy: -20 },
      { dx: -20, dy: 20 },
      { dx: 40, dy: 20 },
      { dx: -40, dy: -20 },
    ];
    const offset = staggerOffsetsCm[step % staggerOffsetsCm.length];
    const activeFp = floorplanRef.current;
    const centerCmX =
      activeFp.widthCm / 2 - product.defaultVariant.lengthCm / 2 + offset.dx;
    const centerCmY =
      activeFp.lengthCm / 2 - product.defaultVariant.widthCm / 2 + offset.dy;

    if (addProductAtCmCoords(product, centerCmX, centerCmY)) {
      showToast(`${product.name} dimuat ke denah ruangan.`);
    }
  };

  const handleCanvasZoom = (delta: number) => {
    setCanvasZoom((prev) =>
      Math.max(0.7, Math.min(1.8, Number((prev + delta).toFixed(2))))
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

  // --- Pointer Drag for Furniture Items (rAF-coalesced 60fps + CSS Landscape Remap) ---
  const itemDragRef = useRef<{
    instanceId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    lastX: number;
    lastY: number;
    pxPerCm: number;
    lengthCm: number;
    widthCm: number;
    scale: number;
    rotation: number;
    hasMoved: boolean;
    zRaised: boolean;
  } | null>(null);

  const handleItemPointerDown = (
    e: ReactPointerEvent<HTMLDivElement>,
    item: HydratedCanvasItem
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    wasDraggingRef.current = false;

    itemDragRef.current = {
      instanceId: item.instanceId,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      lastX: item.x,
      lastY: item.y,
      pxPerCm: stageLayout.pxPerCm,
      lengthCm: item.variant.lengthCm,
      widthCm: item.variant.widthCm,
      scale: item.scale,
      rotation: item.rotation,
      hasMoved: false,
      zRaised: false,
    };
    setDraggingItemId(item.instanceId);
  };

  useEffect(() => {
    if (!draggingItemId) return;

    let rafId: number | null = null;
    let latestClientX = itemDragRef.current?.startX ?? 0;
    let latestClientY = itemDragRef.current?.startY ?? 0;

    const commitPointerPosition = () => {
      rafId = null;
      const drag = itemDragRef.current;
      if (!drag) return;

      const rawDeltaX = latestClientX - drag.startX;
      const rawDeltaY = latestClientY - drag.startY;
      const { deltaX, deltaY } = mapPointerDeltaToCanvas(
        rawDeltaX,
        rawDeltaY,
        isCssLandscapeFallback
      );

      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        if (!drag.hasMoved) {
          drag.hasMoved = true;
          wasDraggingRef.current = true;
          setSelectedItemId(drag.instanceId);
        }
      }

      if (!drag.hasMoved) return;

      const dxCm = deltaX / drag.pxPerCm;
      const dyCm = deltaY / drag.pxPerCm;
      const rawX = drag.origX + dxCm;
      const rawY = drag.origY + dyCm;
      const targetX = snapToGrid ? snapCm(rawX, 20) : Math.round(rawX);
      const targetY = snapToGrid ? snapCm(rawY, 20) : Math.round(rawY);

      const clamped = clampNodeToFloorplan(
        {
          x: targetX,
          y: targetY,
          lengthCm: drag.lengthCm,
          widthCm: drag.widthCm,
          scale: drag.scale,
          rotation: drag.rotation,
        },
        floorplanRef.current,
        floorGeometryRef.current
      );

      const shouldRaiseZ = !drag.zRaised;
      const coordsChanged =
        clamped.x !== drag.lastX || clamped.y !== drag.lastY;

      if (!coordsChanged && !shouldRaiseZ) {
        return;
      }

      const raisedZ = nextZIndexRef.current;
      if (shouldRaiseZ) {
        drag.zRaised = true;
        setNextZIndex((z) => z + 1);
      }
      drag.lastX = clamped.x;
      drag.lastY = clamped.y;

      setCanvasItems((prev) =>
        prev.map((item) => {
          if (item.instanceId !== drag.instanceId) return item;
          const nextZ = shouldRaiseZ ? raisedZ : item.zIndex;
          return { ...item, x: clamped.x, y: clamped.y, zIndex: nextZ };
        })
      );

      if (clamped.x !== drag.origX || clamped.y !== drag.origY) {
        setHasUnsavedChanges(true);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      latestClientX = e.clientX;
      latestClientY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(commitPointerPosition);
      }
    };

    const handlePointerUp = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        commitPointerPosition();
      }
      itemDragRef.current = null;
      setDraggingItemId(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggingItemId, isCssLandscapeFallback, snapToGrid]);

  // --- Pointer Drag for Interactive Wall & Cutout Resize Handles (10 cm snap) ---
  const wallDragRef = useRef<{
    handle: WallHandleKind;
    startX: number;
    startY: number;
    origFloorplan: MoodboardFloorplanConfig;
    lockedPxPerCm: number;
  } | null>(null);

  const handleWallHandlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>, handle: WallHandleKind) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();

      wallDragRef.current = {
        handle,
        startX: e.clientX,
        startY: e.clientY,
        origFloorplan: floorplanRef.current,
        lockedPxPerCm: stageLayout.pxPerCm,
      };
      setActiveWallDrag({
        handle,
        lockedPxPerCm: stageLayout.pxPerCm,
        lockedOffsetX: stageLayout.floorOffsetX,
        lockedOffsetY: stageLayout.floorOffsetY,
        lockedStageW: stageLayout.stagePxW,
        lockedStageH: stageLayout.stagePxH,
      });
    },
    [
      stageLayout.floorOffsetX,
      stageLayout.floorOffsetY,
      stageLayout.pxPerCm,
      stageLayout.stagePxH,
      stageLayout.stagePxW,
    ]
  );

  useEffect(() => {
    if (!activeWallDrag) return;

    let rafId: number | null = null;
    let latestClientX = wallDragRef.current?.startX ?? 0;
    let latestClientY = wallDragRef.current?.startY ?? 0;

    const commitWallDrag = () => {
      rafId = null;
      const drag = wallDragRef.current;
      if (!drag) return;

      const rawDeltaX = latestClientX - drag.startX;
      const rawDeltaY = latestClientY - drag.startY;
      const { deltaX, deltaY } = mapPointerDeltaToCanvas(
        rawDeltaX,
        rawDeltaY,
        isCssLandscapeFallback
      );

      const deltaCmX = snapCm(deltaX / drag.lockedPxPerCm, 10);
      const deltaCmY = snapCm(deltaY / drag.lockedPxPerCm, 10);

      const orig = drag.origFloorplan;
      const patch: Partial<MoodboardFloorplanConfig> = {};

      if (drag.handle === 'east' || drag.handle === 'southeast') {
        patch.widthCm = orig.widthCm + deltaCmX;
      }
      if (drag.handle === 'south' || drag.handle === 'southeast') {
        patch.lengthCm = orig.lengthCm + deltaCmY;
      }
      if (
        drag.handle === 'cutout-width' ||
        drag.handle === 'cutout-corner'
      ) {
        const isRightSide =
          orig.cutoutCorner === 'top-right' ||
          orig.cutoutCorner === 'bottom-right';
        patch.cutoutWidthCm = isRightSide
          ? orig.cutoutWidthCm - deltaCmX
          : orig.cutoutWidthCm + deltaCmX;
      }
      if (
        drag.handle === 'cutout-length' ||
        drag.handle === 'cutout-corner'
      ) {
        const isBottomSide =
          orig.cutoutCorner === 'bottom-left' ||
          orig.cutoutCorner === 'bottom-right';
        patch.cutoutLengthCm = isBottomSide
          ? orig.cutoutLengthCm - deltaCmY
          : orig.cutoutLengthCm + deltaCmY;
      }

      applyFloorplanUpdate(patch, true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      latestClientX = e.clientX;
      latestClientY = e.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(commitWallDrag);
      }
    };

    const handlePointerUp = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        commitWallDrag();
      }
      wallDragRef.current = null;
      setActiveWallDrag(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [activeWallDrag, applyFloorplanUpdate, isCssLandscapeFallback]);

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
        const z = nextZIndexRef.current;
        setCanvasItems((curr) =>
          curr.map((i) =>
            i.instanceId === item.instanceId ? { ...i, zIndex: z } : i
          )
        );
        setNextZIndex((curr) => curr + 1);
      }
      return next;
    });
  };

  // --- Item Controls (All Clamp Automatically to Active Room Shape) ---
  const handleRotate = (instanceId: string, deltaDeg = 45) => {
    const fp = floorplanRef.current;
    const geo = floorGeometryRef.current;
    applyCanvasChange((prev) =>
      prev.map((item) => {
        if (item.instanceId !== instanceId) return item;
        const nextRot = (item.rotation + deltaDeg) % 360;
        const clamped = clampNodeToFloorplan(
          {
            x: item.x,
            y: item.y,
            lengthCm: item.variant.lengthCm,
            widthCm: item.variant.widthCm,
            scale: item.scale,
            rotation: nextRot,
          },
          fp,
          geo
        );
        return { ...item, rotation: nextRot, x: clamped.x, y: clamped.y };
      })
    );
  };

  const handleScale = (instanceId: string, delta: number) => {
    const fp = floorplanRef.current;
    const geo = floorGeometryRef.current;
    applyCanvasChange((prev) =>
      prev.map((item) => {
        if (item.instanceId !== instanceId) return item;
        const nextScale = Math.max(
          0.6,
          Math.min(1.8, Number((item.scale + delta).toFixed(2)))
        );
        const clamped = clampNodeToFloorplan(
          {
            x: item.x,
            y: item.y,
            lengthCm: item.variant.lengthCm,
            widthCm: item.variant.widthCm,
            scale: nextScale,
            rotation: item.rotation,
          },
          fp,
          geo
        );
        return { ...item, scale: nextScale, x: clamped.x, y: clamped.y };
      })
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
    const clamped = clampNodeToFloorplan(
      {
        x: target.x + 20,
        y: target.y + 20,
        lengthCm: target.variant.lengthCm,
        widthCm: target.variant.widthCm,
        scale: target.scale,
        rotation: target.rotation,
      },
      floorplanRef.current,
      floorGeometryRef.current
    );

    const duplicated: HydratedCanvasItem = {
      ...target,
      instanceId: newId,
      x: clamped.x,
      y: clamped.y,
      zIndex: nextZIndexRef.current,
    };
    setNextZIndex((z) => z + 1);
    applyCanvasChange((prev) => [...prev, duplicated]);
    setSelectedItemId(newId);
  };

  const handleSelectVariant = (instanceId: string, variant: CatalogVariant) => {
    const fp = floorplanRef.current;
    const geo = floorGeometryRef.current;
    applyCanvasChange((prev) =>
      prev.map((item) => {
        if (item.instanceId !== instanceId) return item;
        const clamped = clampNodeToFloorplan(
          {
            x: item.x,
            y: item.y,
            lengthCm: variant.lengthCm,
            widthCm: variant.widthCm,
            scale: item.scale,
            rotation: item.rotation,
          },
          fp,
          geo
        );
        return { ...item, variant, x: clamped.x, y: clamped.y };
      })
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
    const clamped = clampItemsList(
      sampleItems,
      floorplanRef.current,
      floorGeometryRef.current
    );
    applyCanvasChange(() => clamped);
    setSelectedItemId(clamped[0]?.instanceId ?? null);
  };

  // --- Database Moodboard Persistence ---
  const handleSelectSavedBoard = (boardId: string) => {
    if (!boardId) {
      setActiveMoodboardId(null);
      setBoardTitle('Denah Ruangan Baru');
      floorplanRef.current = DEFAULT_FLOORPLAN_CONFIG;
      setFloorplan(DEFAULT_FLOORPLAN_CONFIG);
      setCanvasItems([]);
      setSelectedItemId(null);
      setHasUnsavedChanges(false);
      return;
    }

    const found = savedMoodboards.find((b) => b.id === boardId);
    if (!found) return;

    const loadedFp = extractFloorplanFromMoodboard(found);
    floorplanRef.current = loadedFp;
    setActiveMoodboardId(found.id);
    setBoardTitle(found.title);
    setFloorplan(loadedFp);
    const hydrated = clampItemsList(
      hydrateNodes(found.canvasState, productsById),
      loadedFp
    );
    setCanvasItems(hydrated);
    setSelectedItemId(hydrated[0]?.instanceId ?? null);
    setHasUnsavedChanges(false);
  };

  const handleNewBoard = () => {
    setActiveMoodboardId(null);
    setBoardTitle(`Denah Ruangan #${savedMoodboards.length + 1}`);
    floorplanRef.current = DEFAULT_FLOORPLAN_CONFIG;
    setFloorplan(DEFAULT_FLOORPLAN_CONFIG);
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
    const currentFp = normalizeFloorplanConfig(floorplanRef.current);
    const payload = {
      title: trimmedTitle,
      room_width_cm: currentFp.widthCm,
      room_length_cm: currentFp.lengthCm,
      canvas_state: {
        nodes: serializeItems(canvasItems),
        roomShape: currentFp.shape,
        cutoutCorner: currentFp.cutoutCorner,
        cutoutWidthCm: currentFp.cutoutWidthCm,
        cutoutLengthCm: currentFp.cutoutLengthCm,
      },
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
      const savedFp = extractFloorplanFromMoodboard(saved);
      floorplanRef.current = savedFp;
      setActiveMoodboardId(saved.id);
      setBoardTitle(saved.title);
      setFloorplan(savedFp);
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
        const nextFp = extractFloorplanFromMoodboard(nextBoard);
        floorplanRef.current = nextFp;
        setActiveMoodboardId(nextBoard.id);
        setBoardTitle(nextBoard.title);
        setFloorplan(nextFp);
        const hydrated = clampItemsList(
          hydrateNodes(nextBoard.canvasState, productsById),
          nextFp
        );
        setCanvasItems(hydrated);
        setSelectedItemId(hydrated[0]?.instanceId ?? null);
      } else {
        setActiveMoodboardId(null);
        setBoardTitle('Denah Ruangan Saya');
        floorplanRef.current = DEFAULT_FLOORPLAN_CONFIG;
        setFloorplan(DEFAULT_FLOORPLAN_CONFIG);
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

  const roomSummaryLabel = `${(floorplan.widthCm / 100).toFixed(1)}×${(
    floorplan.lengthCm / 100
  ).toFixed(1)} m (${floorGeometry.areaM2.toFixed(1)} m²)`;

  const occupancyPct =
    floorGeometry.areaM2 > 0
      ? Math.round((totalAreaM2 / floorGeometry.areaM2) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 lg:px-12 py-4 sm:py-6 space-y-4 sm:space-y-5">
      {/* Header Banner + DB Controls */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#F3F4F6] space-y-3 sm:space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-[11px] sm:text-xs font-bold">
                <LayersIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#97A87A]" />
                <span>Studio Moodboard 2D Interaktif</span>
              </div>
              {isAuthenticated ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#1A241E] text-[11px] sm:text-xs font-bold">
                  <CheckCircleIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#DB9558]" />
                  <span>
                    {hasUnsavedChanges
                      ? 'Perubahan belum disimpan'
                      : activeMoodboardId
                        ? 'Tersimpan di Akun Anda'
                        : 'Siap disimpan ke akun Anda'}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] text-[11px] sm:text-xs font-bold">
                  <LockPrivacyIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#DB9558]" />
                  <span>Mode Tamu — Masuk untuk Menyimpan</span>
                </div>
              )}
            </div>

            <h1 className="text-lg sm:text-2xl font-extrabold text-[#1A241E] tracking-tight leading-tight">
              Drag &amp; Drop Furnitur ke Denah Ruangan
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed line-clamp-2 sm:line-clamp-none">
              Atur ukuran dan bentuk denah (Persegi Panjang atau Bentuk L), lalu
              tarik furnitur RUMA berskala nyata ke dalam ruangan Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetCanvas}
              className="px-3 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-semibold text-[#6B7280] hover:text-[#DC2626] hover:bg-[#DC2626]/10 border border-[#E5E7EB] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcwIcon className="w-3.5 h-3.5" />
              <span>Reset Furnitur</span>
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
              <MagnetIcon className="w-3.5 h-3.5" />
              <span>Magnet 20cm: {snapToGrid ? 'Aktif' : 'Bebas'}</span>
            </button>

            <div className="flex items-center gap-1 bg-[#F3F4F6] p-1 rounded-xl sm:rounded-2xl border border-[#F3F4F6] overflow-x-auto max-w-full no-scrollbar">
              {ROOM_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() =>
                    handleApplyPreset(preset.widthCm, preset.lengthCm)
                  }
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activePresetKey === preset.key
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'text-[#4B5563] hover:text-[#1A241E]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={openFloorplanDrawer}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                  activePresetKey === 'custom'
                    ? 'bg-[#DB9558] text-white shadow-xs'
                    : 'bg-white text-[#1A241E] hover:bg-[#FCFBF8]'
                }`}
              >
                <RulerDimensionIcon className="w-3 h-3" />
                <span>
                  {activePresetKey === 'custom'
                    ? floorplan.shape === 'l-shape'
                      ? 'Bentuk L'
                      : 'Kustom'
                    : 'Kustom'}
                </span>
              </button>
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
                <FolderPlusIcon className="w-3.5 h-3.5 text-[#DB9558]" />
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
                  <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <TrashDeleteIcon className="w-3.5 h-3.5" />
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
                <SpinnerIcon className="w-4 h-4 animate-spin" />
              ) : (
                <SaveIcon className="w-4 h-4 text-[#DB9558]" />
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
                <AlertInfoIcon className="w-3.5 h-3.5" />
              ) : (
                <CheckIcon className="w-3 h-3" />
              )}
            </div>
            <span>{toast.message}</span>
          </div>
        )}

        {/* Fullscreen Studio Top HUD */}
        {isFullscreen && (
          <div className="bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-2 sm:px-4 py-1.5 sm:py-2 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 shadow-xs overflow-x-auto no-scrollbar">
            {/* Left HUD: Hamburger Furnitur + Atur Denah + Toggle Normal */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openCatalogDrawer}
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 shadow-2xs cursor-pointer transition-colors whitespace-nowrap"
                aria-label="Buka Koleksi Furnitur"
              >
                <MenuHamburgerIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DB9558]" />
                <span>Furnitur</span>
              </button>

              <button
                type="button"
                onClick={openFloorplanDrawer}
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-[#047857] text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                aria-label="Atur Ukuran dan Bentuk Denah"
              >
                <RulerDimensionIcon className="w-3.5 h-3.5 text-[#047857]" />
                <span>Atur Denah</span>
              </button>

              <button
                type="button"
                onClick={() => void exitFullscreen()}
                className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-[#FCF9EA] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#1A241E] text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                title="Kembali ke Tampilan Normal (Esc)"
                aria-label="Kembali ke Mode Normal"
              >
                <MinimizeIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                <span>Normal</span>
              </button>
            </div>

            {/* Center HUD: Ringkasan Denah, Magnet & Zoom */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openFloorplanDrawer}
                className="px-2 py-1 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[10px] sm:text-[11px] font-mono font-bold text-[#1A241E] cursor-pointer whitespace-nowrap"
                title="Klik untuk ubah ukuran & bentuk denah"
              >
                {roomSummaryLabel}
                {floorplan.shape === 'l-shape' ? ' • L' : ''}
              </button>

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
                <MagnetIcon className="w-3 h-3" />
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
                  <ZoomOutIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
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
                  disabled={canvasZoom >= 1.8}
                  aria-label="Perbesar Zoom Kanvas"
                  className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ZoomInIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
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
                  <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <SaveIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                )}
                <span>{isSaving ? 'Simpan...' : 'Simpan'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleBuyBundle()}
                disabled={canvasItems.length === 0}
                className="px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-[11px] sm:text-xs font-bold flex items-center gap-1 sm:gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <CartBagIcon className="w-3.5 h-3.5 text-[#DB9558]" />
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
              : 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-4 sm:gap-5 xl:gap-6 items-start w-full'
          }
        >
          {/* Left / Fullscreen: Spacious Interactive Floorplan Canvas */}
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
                    <MoveIcon className="w-4 h-4 text-[#97A87A]" />
                    <span>
                      {canvasItems.length}/{MAX_MOODBOARD_ITEMS} Furnitur
                    </span>
                  </span>
                  <span className="text-[#D1D5DB]">|</span>
                  <span className="text-[#6B7280] text-[11px] sm:text-xs">
                    Denah:{' '}
                    <strong className="text-[#1A241E] font-mono text-xs">
                      {roomSummaryLabel}
                    </strong>
                    {floorplan.shape === 'l-shape' && (
                      <span className="ml-1 text-[10px] font-bold text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] px-1.5 py-0.5 rounded-md">
                        Bentuk L
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {/* Atur Denah Button */}
                  <button
                    type="button"
                    onClick={openFloorplanDrawer}
                    className="px-2.5 py-1.5 text-[11px] sm:text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer font-bold border bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] hover:bg-[#D1FAE5]"
                    aria-label="Atur Ukuran dan Bentuk Denah"
                  >
                    <RulerDimensionIcon className="w-3.5 h-3.5 text-[#047857]" />
                    <span>Atur Denah</span>
                  </button>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-0.5 bg-[#F3F4F6] p-0.5 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleCanvasZoom(-0.1)}
                      disabled={canvasZoom <= 0.7}
                      aria-label="Perkecil Zoom Kanvas"
                      className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <ZoomOutIcon className="w-3.5 h-3.5" />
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
                      disabled={canvasZoom >= 1.8}
                      aria-label="Perbesar Zoom Kanvas"
                      className="p-1 rounded-lg text-[#1A241E] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <ZoomInIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetCanvas}
                    className="px-2 py-1.5 text-[11px] sm:text-xs text-[#4B5563] hover:text-[#1A241E] hover:bg-[#F3F4F6] rounded-xl transition-colors flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <RotateCcwIcon className="w-3.5 h-3.5" />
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
                    <TrashDeleteIcon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Bersihkan</span>
                  </button>

                  {/* Hamburger Furnitur Drawer Trigger (Mobile < 1024px) */}
                  <button
                    type="button"
                    onClick={openCatalogDrawer}
                    className="inline-flex lg:hidden px-2.5 py-1.5 text-[11px] bg-[#1A241E] text-white rounded-xl items-center gap-1.5 font-bold cursor-pointer shadow-2xs"
                    aria-label="Buka Koleksi Furnitur"
                  >
                    <MenuHamburgerIcon className="w-3.5 h-3.5 text-[#DB9558]" />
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
                    <MaximizeIcon className="w-3.5 h-3.5 text-[#DB9558]" />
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
                    <strong>Skala Proporsional 1:1:</strong> Geser garis dinding
                    hitam/oranye untuk ubah ukuran denah, atau klik{' '}
                    <strong>Atur Denah</strong>.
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
                isFullscreen
                  ? 'flex-1 min-h-0'
                  : 'mt-3 h-[500px] sm:h-[600px] lg:h-[680px] xl:h-[720px]'
              } overflow-auto overscroll-contain rounded-2xl border transition-all bg-[#F3F2EE] ${
                isCanvasDragOver
                  ? 'border-2 border-dashed border-[#97A87A] ring-4 ring-[#97A87A]/15 bg-[#ECFDF5]/60'
                  : 'border-[#E5E7EB]'
              }`}
            >
              {/* Outer Stage Background */}
              <div
                ref={canvasRef}
                onDragOver={handleCanvasDragOver}
                onDragLeave={handleCanvasDragLeave}
                onDrop={handleCanvasDrop}
                onClick={() => setSelectedItemId(null)}
                className="relative select-none"
                style={{
                  width: `${stageLayout.stagePxW}px`,
                  height: `${stageLayout.stagePxH}px`,
                  backgroundImage:
                    'radial-gradient(#CBD5E1 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                {isCanvasDragOver && (
                  <div className="absolute inset-0 bg-[#97A87A]/10 backdrop-blur-2xs flex flex-col items-center justify-center pointer-events-none z-50">
                    <div className="bg-white/95 px-5 py-3 rounded-2xl shadow-xl border border-[#97A87A] flex items-center gap-3">
                      <PlusIcon className="w-5 h-5 text-[#97A87A] animate-bounce" />
                      <div>
                        <div className="text-sm font-bold text-[#1A241E]">
                          Lepaskan di Sini!
                        </div>
                        <div className="text-xs text-[#6B7280]">
                          {draggedSidebarProduct
                            ? draggedSidebarProduct.name
                            : 'Letakkan furnitur pada denah'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Proportional Interactive Room Floorplan Container */}
                <div
                  ref={floorRef}
                  className="absolute"
                  style={{
                    left: `${stageLayout.floorOffsetX}px`,
                    top: `${stageLayout.floorOffsetY}px`,
                    width: `${stageLayout.floorPxW}px`,
                    height: `${stageLayout.floorPxH}px`,
                  }}
                >
                  <MoodboardFloorplanSurface
                    floorplan={floorplan}
                    geometry={floorGeometry}
                    pxPerCm={stageLayout.pxPerCm}
                    floorPxW={stageLayout.floorPxW}
                    floorPxH={stageLayout.floorPxH}
                    snapToGrid={snapToGrid}
                    activeWallHandle={activeWallDrag?.handle ?? null}
                    onWallHandlePointerDown={handleWallHandlePointerDown}
                  />

                  {/* Proportionally Scaled Furniture Nodes */}
                  {canvasItems.map((item) => {
                    const isSelected = selectedItemId === item.instanceId;
                    const isBeingDragged = draggingItemId === item.instanceId;

                    const itemCmW = item.variant.lengthCm * item.scale;
                    const itemCmH = item.variant.widthCm * item.scale;
                    const pixelW = Math.max(
                      12,
                      itemCmW * stageLayout.pxPerCm
                    );
                    const pixelH = Math.max(
                      12,
                      itemCmH * stageLayout.pxPerCm
                    );
                    const isCompact = pixelW < 84 || pixelH < 52;
                    const isTiny = pixelW < 48 || pixelH < 30;
                    const needsHitPadding = Math.min(pixelW, pixelH) < 32;

                    const showToolbarBelow =
                      item.y * stageLayout.pxPerCm < 74;
                    const alignToolbarClass =
                      item.x < floorplan.widthCm * 0.25
                        ? 'left-0'
                        : item.x > floorplan.widthCm * 0.68
                          ? 'right-0'
                          : 'left-1/2 -translate-x-1/2';

                    return (
                      <div
                        key={item.instanceId}
                        data-canvas-item={item.instanceId}
                        onPointerDown={(e) => handleItemPointerDown(e, item)}
                        onClick={(e) => handleItemClick(e, item)}
                        className={`absolute touch-none select-none ${
                          isBeingDragged ? 'cursor-grabbing' : 'cursor-grab'
                        }`}
                        style={{
                          left: `${item.x * stageLayout.pxPerCm}px`,
                          top: `${item.y * stageLayout.pxPerCm}px`,
                          width: `${pixelW}px`,
                          height: `${pixelH}px`,
                          zIndex: isBeingDragged ? 45 : item.zIndex || 10,
                        }}
                      >
                        {needsHitPadding && (
                          <div
                            className="absolute -inset-2.5"
                            aria-hidden="true"
                          />
                        )}

                        {/* Rotated Physical Footprint Box */}
                        <div
                          className={`relative w-full h-full rounded-lg overflow-hidden bg-white transition-shadow ${
                            isSelected
                              ? 'border-2 border-[#DB9558] ring-3 ring-[#DB9558]/25 shadow-xl'
                              : isBeingDragged
                                ? 'border-2 border-[#97A87A] shadow-2xl'
                                : 'border border-[#1A241E]/35 shadow-sm hover:border-[#97A87A]'
                          }`}
                          style={{
                            transform: `rotate(${item.rotation}deg)`,
                            transformOrigin: 'center center',
                          }}
                        >
                          <ImageWithSkeleton
                            src={item.variant.imageUrl}
                            alt={item.product.name}
                            objectFit="cover"
                            sizes="240px"
                            className="pointer-events-none opacity-85"
                          />

                          <div
                            className="absolute inset-0 bg-gradient-to-t from-[#1A241E]/75 via-[#1A241E]/15 to-white/20 pointer-events-none"
                            aria-hidden="true"
                          />

                          {/* Front Orientation Marker */}
                          <span
                            className="absolute top-0.5 left-1/2 -translate-x-1/2 h-1 w-1/3 max-w-8 rounded-full bg-[#97A87A] pointer-events-none"
                            aria-hidden="true"
                          />

                          {/* Color Swatch Dot for Tiny Footprints */}
                          {isTiny && (
                            <span
                              className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full border border-white shadow-2xs pointer-events-none"
                              style={{
                                backgroundColor: item.variant.colorHex,
                              }}
                            />
                          )}

                          {/* Compact Dimension Pill */}
                          {!isTiny && isCompact && (
                            <div className="absolute inset-x-0.5 bottom-0.5 flex justify-center pointer-events-none">
                              <span className="px-1 py-0.2 rounded bg-[#1A241E]/85 text-white text-[8px] font-mono font-semibold truncate max-w-full">
                                {Math.round(itemCmW)}×{Math.round(itemCmH)}
                              </span>
                            </div>
                          )}

                          {/* Full Label when Footprint has Room */}
                          {!isCompact && (
                            <div className="absolute inset-x-1.5 bottom-1 pointer-events-none space-y-0.5">
                              <div className="text-[10px] font-bold text-white leading-tight truncate drop-shadow-xs">
                                {item.product.name}
                              </div>
                              <div className="flex items-center justify-between gap-1 text-[9px] font-mono text-white/90">
                                <span>
                                  {Math.round(itemCmW)}×{Math.round(itemCmH)} cm
                                </span>
                                {item.scale !== 1 && (
                                  <span className="px-1 rounded bg-[#DB9558] text-white font-bold">
                                    {item.scale}×
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Live Drag Readout Pill */}
                        {isBeingDragged && (
                          <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-2 py-0.5 rounded-md bg-[#1A241E]/95 text-white text-[10px] font-mono whitespace-nowrap shadow-md">
                            {item.product.name} • X:{Math.round(item.x)} Y:
                            {Math.round(item.y)} cm
                          </div>
                        )}

                        {/* Upright Floating Toolbar & Variant Inspector (Not Rotated!) */}
                        {isSelected && !isBeingDragged && (
                          <div
                            className={`absolute ${
                              showToolbarBelow ? 'top-full mt-2' : 'bottom-full mb-2'
                            } ${alignToolbarClass} bg-[#1A241E] text-white rounded-xl p-1.5 shadow-2xl z-50 border border-white/10 min-w-[220px] max-w-[270px] space-y-1.5`}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-between gap-2 px-1 border-b border-white/10 pb-1">
                              <div className="min-w-0">
                                <div className="text-[11px] font-bold truncate">
                                  {item.product.name}
                                </div>
                                <div className="text-[9px] font-mono text-white/75">
                                  {Math.round(itemCmW)}×{Math.round(itemCmH)} cm
                                  • {formatRupiah(item.variant.price)}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                {item.product.variants.map((v) => (
                                  <button
                                    key={v.id}
                                    type="button"
                                    onClick={() =>
                                      handleSelectVariant(item.instanceId, v)
                                    }
                                    className={`w-3.5 h-3.5 rounded-full border transition-transform cursor-pointer ${
                                      item.variant.id === v.id
                                        ? 'ring-2 ring-[#DB9558] scale-110 border-white'
                                        : 'border-white/30 hover:scale-105'
                                    }`}
                                    style={{ backgroundColor: v.colorHex }}
                                    title={v.colorName}
                                    aria-label={`Pilih warna ${v.colorName}`}
                                  />
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setQuickViewState({
                                    product: item.product,
                                    variant: item.variant,
                                  })
                                }
                                className="p-1.5 hover:bg-white/10 rounded-lg text-[#97A87A] transition-colors cursor-pointer"
                                title="Quick View Furnitur"
                                aria-label={`Quick View ${item.product.name}`}
                              >
                                <EyeQuickViewIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleRotate(item.instanceId, 45)
                                }
                                className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                                title="Putar 45°"
                                aria-label="Putar 45 derajat"
                              >
                                <RotateCwIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleScale(item.instanceId, 0.1)
                                }
                                className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                                title="Perbesar Skala"
                                aria-label="Perbesar ukuran"
                              >
                                <ZoomInIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleScale(item.instanceId, -0.1)
                                }
                                className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                                title="Perkecil Skala"
                                aria-label="Perkecil ukuran"
                              >
                                <ZoomOutIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicate(item.instanceId)}
                                className="p-1.5 hover:bg-white/10 rounded-lg text-white transition-colors cursor-pointer"
                                title="Duplikat"
                                aria-label="Duplikat furnitur"
                              >
                                <CopyIcon className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-px h-4 bg-white/20 mx-0.5" />
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveItem(item.instanceId)
                                }
                                className="p-1.5 hover:bg-red-600 rounded-lg text-red-400 hover:text-white transition-colors cursor-pointer"
                                title="Hapus"
                                aria-label="Hapus dari kanvas"
                              >
                                <TrashDeleteIcon className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {canvasItems.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#9CA3AF] pointer-events-none p-4 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-white/90 border border-[#E5E7EB] flex items-center justify-center mb-2 shadow-xs">
                        <MoveIcon className="w-6 h-6 text-[#97A87A]" />
                      </div>
                      <h3 className="font-bold text-[#1A241E] text-sm mb-0.5">
                        Denah Kosong
                      </h3>
                      <p className="text-[11px] max-w-xs text-[#6B7280] leading-relaxed">
                        Tarik furnitur dari katalog atau klik tombol
                        &ldquo;+&rdquo; untuk menata ruangan berskala nyata.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {!isFullscreen && (
              <div className="mt-3 pt-3 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6B7280]">
                <div className="flex items-center gap-2">
                  <InfoCircleIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
                  <span>
                    Tap furnitur untuk putar 45°, ganti warna varian, atau Quick
                    View; tarik handle di dinding untuk ubah ukuran ruangan.
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[#9CA3AF] shrink-0">
                  Okupansi: {occupancyPct}% ({totalAreaM2.toFixed(2)} /{' '}
                  {floorGeometry.areaM2.toFixed(2)} m²)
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
                    Seret kartu ke denah atau klik tombol +:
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
                    <SparkleBadgeIcon className="w-4 h-4 text-[#DB9558]" />
                    <span>Ringkasan Komposisi Ruangan</span>
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    Estimasi kebutuhan ruang &amp; total investasi seluruh
                    furnitur di denah Anda.
                  </p>
                </div>

                <div className="text-xs space-y-2 pt-2 border-t border-[#F3F4F6]">
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Luas Denah Ruangan:</span>
                    <span className="font-bold text-[#1A241E] font-mono">
                      {floorGeometry.areaM2.toFixed(2)} m² (
                      {floorplan.shape === 'l-shape' ? 'Bentuk L' : 'Persegi'})
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Total Item di Kanvas:</span>
                    <span className="font-bold text-[#1A241E]">
                      {canvasItems.length} produk
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6B7280]">
                    <span>Estimasi Tapak Lantai:</span>
                    <span
                      className={`font-bold ${
                        totalAreaM2 > floorGeometry.areaM2
                          ? 'text-[#DC2626]'
                          : 'text-[#97A87A]'
                      }`}
                    >
                      {totalAreaM2.toFixed(2)} m² ({occupancyPct}%)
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
                  <CartBagIcon className="w-4 h-4 text-[#DB9558]" />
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

        {/* Slide-Over "Atur Denah" Drawer (Inside containerRef for Normal, Fullscreen & CSS Landscape Fallback) */}
        <MoodboardFloorplanDrawer
          isOpen={isFloorplanDrawerOpen}
          onClose={() => setIsFloorplanDrawerOpen(false)}
          floorplan={floorplan}
          onUpdateFloorplan={(patch) => applyFloorplanUpdate(patch, true)}
          onApplyPreset={handleApplyPreset}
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
