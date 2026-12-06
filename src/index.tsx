import React from 'react';
import { defineExtension } from '@grove/sdk';
import { ContainerManagerPage } from './containers/ContainerManagerPage';

export default defineExtension({
  id: 'containers',
  DashboardView: () => <ContainerManagerPage />,
  windows: {
    containers: () => <ContainerManagerPage />,
  },
});
