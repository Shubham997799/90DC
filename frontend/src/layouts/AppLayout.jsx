import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import BottomNav from '../components/BottomNav';

export default function AppLayout({ title = '90 DAYS', children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Navbar pageTitle={title} onMenuClick={() => setSidebarOpen(true)} />
        <main className="app-content">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
