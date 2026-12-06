import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Containers & Services Responsive Architecture', () => {
  const overviewFile = path.resolve(
    __dirname,
    '../../src/renderer/src/views/containers/ContainersOverviewView.tsx'
  );
  const managerFile = path.resolve(
    __dirname,
    '../../src/renderer/src/views/containers/ContainerManagerPage.tsx'
  );
  const rowFile = path.resolve(
    __dirname,
    '../../src/renderer/src/views/containers/ContainerRow.tsx'
  );
  const servicesFile = path.resolve(
    __dirname,
    '../../src/renderer/src/views/containers/ContainersServicesView.tsx'
  );
  const imagesFile = path.resolve(
    __dirname,
    '../../src/renderer/src/views/containers/ContainersImagesView.tsx'
  );
  const drawerFile = path.resolve(
    __dirname,
    '../../src/renderer/src/views/containers/ContainerDetailDrawer.tsx'
  );
  const statRailFile = path.resolve(
    __dirname,
    '../../src/renderer/src/components/dashboard/bento/BentoStatRail.tsx'
  );
  const tabsFile = path.resolve(
    __dirname,
    '../../src/renderer/src/components/dashboard/bento/BentoTabs.tsx'
  );

  it('verifies ContainersOverviewView uses responsive grid breakpoints for KPI metrics', () => {
    const content = fs.readFileSync(overviewFile, 'utf-8');
    const statRailContent = fs.readFileSync(statRailFile, 'utf-8');
    expect(content).toContain('<BentoStatRail columns={4}>');
    expect(statRailContent).toContain('grid-cols-2 sm:grid-cols-4');
    expect(content).toContain('grid grid-cols-1 lg:grid-cols-3');
    expect(content).toContain('flex flex-col sm:flex-row sm:items-center justify-between');
  });

  it('verifies ContainerManagerPage applies responsive header layout, search and tabs', () => {
    const content = fs.readFileSync(managerFile, 'utf-8');
    const tabsContent = fs.readFileSync(tabsFile, 'utf-8');
    expect(content).toContain('<BentoHeader');
    expect(content).toContain('<BentoTabs');
    expect(content).toContain('px-5 md:px-8');
    expect(content).toContain('px-4 sm:px-6 lg:px-8');
    expect(content).toContain('flex items-center gap-2 flex-wrap sm:flex-nowrap');
    expect(content).toContain('flex-1 sm:w-48 sm:flex-initial');
    expect(tabsContent).toContain('flex flex-col sm:flex-row sm:items-center justify-between');
    expect(tabsContent).toContain('overflow-x-auto scrollbar-none');
    expect(tabsContent).toContain('shrink-0 whitespace-nowrap');
  });

  it('verifies ContainerRow applies responsive hiding on secondary telemetry and tags', () => {
    const content = fs.readFileSync(rowFile, 'utf-8');
    expect(content).toContain('hidden min-[480px]:');
    expect(content).toContain('hidden sm:flex');
  });

  it('verifies dedicated Services and Images views integrate responsive layouts', () => {
    const servicesContent = fs.readFileSync(servicesFile, 'utf-8');
    expect(servicesContent).toContain('flex items-center justify-between');
    expect(servicesContent).toContain('hidden md:inline-block');

    const imagesContent = fs.readFileSync(imagesFile, 'utf-8');
    expect(imagesContent).toContain('grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4');
  });

  it('verifies ContainerDetailDrawer integrates database explorer, logs, and inspect tabs', () => {
    const content = fs.readFileSync(drawerFile, 'utf-8');
    expect(content).toContain('DatabaseView');
    expect(content).toContain('LogsView');
    expect(content).toContain('InspectView');
    expect(content).toContain('OverviewView');
  });
});
