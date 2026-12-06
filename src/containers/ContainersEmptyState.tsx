import React from 'react';
import type {
  Container,
  ContainerImage,
  ContainerSystemState,
  Server as ServerType,
} from './types';
import { ContainersBentoOverview } from './ContainersBentoOverview';

export interface EmptyStateProps {
  onRun: () => void;
  onPull: () => void;
  containers: number | Container[];
  running?: number;
  images: number | ContainerImage[];
  servers: number | ServerType[];
  system: ContainerSystemState;
  onSelectContainer?: (id: string) => void;
  onSelectImage?: (id: string) => void;
  onSelectServer?: (id: string) => void;
  onScanServers?: () => void;
  onSystemStart?: () => void;
  onAction?: (action: 'start' | 'stop' | 'restart', id: string) => void;
}

export function ContainersEmptyState({
  onRun,
  onPull,
  containers,
  images,
  servers,
  system,
  onSelectContainer = () => {},
  onSelectImage = () => {},
  onSelectServer = () => {},
  onScanServers,
  onSystemStart,
  onAction,
}: EmptyStateProps) {
  const containerList: Container[] = Array.isArray(containers) ? containers : [];
  const imageList: ContainerImage[] = Array.isArray(images) ? images : [];
  const serverList: ServerType[] = Array.isArray(servers) ? servers : [];

  return (
    <ContainersBentoOverview
      system={system}
      containers={containerList}
      images={imageList}
      servers={serverList}
      onSelectContainer={onSelectContainer}
      onSelectImage={onSelectImage}
      onSelectServer={onSelectServer}
      onRunNew={onRun}
      onPullImage={onPull}
      onScanServers={onScanServers}
      onSystemStart={onSystemStart}
      onAction={onAction}
    />
  );
}
