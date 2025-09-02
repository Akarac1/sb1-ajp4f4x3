import React from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  breadcrumbs?: Array<{ name: string; href?: string }>;
  showPublishButton?: boolean;
}

export default function Layout({ children, title, breadcrumbs, showPublishButton }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="ml-64">
        <TopNav title={title} breadcrumbs={breadcrumbs} showPublishButton={showPublishButton} />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}