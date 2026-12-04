'use client';

import dynamic from 'next/dynamic';
import type { ARViewerModalProps } from './ARViewerModal';

const LazyARViewerModal = dynamic(
  () => import('./ARViewerModal').then((mod) => mod.ARViewerModal),
  { ssr: false }
);

export function ARViewerDynamic(props: ARViewerModalProps) {
  if (!props.isOpen || !props.product) {
    return null;
  }
  return <LazyARViewerModal {...props} />;
}
