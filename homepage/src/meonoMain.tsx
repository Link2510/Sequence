import React from 'react';
import { createRoot } from 'react-dom/client';
import { ExplodingKittensGame } from './components/ExplodingKittensGame';
import './index.css';

/** Trang riêng của Mèo Nổ, dùng chung component với bản trong trang chủ. */
createRoot(document.getElementById('root')!).render(
  <ExplodingKittensGame
    onLeave={() => {
      window.location.href = '../';
    }}
  />
);
