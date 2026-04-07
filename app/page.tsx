'use client';

import dynamic from 'next/dynamic';

const SceneWrapper = dynamic(
  () => import('@/components/three/SceneWrapper'),
  { ssr: false }
);

export default function Home() {
  return (
    <main style={{ width: '100%', height: '100vh' }}>
      <SceneWrapper />
    </main>
  );
}
