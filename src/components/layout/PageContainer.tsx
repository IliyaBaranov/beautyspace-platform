import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { UserRole } from '@/types';

interface PageContainerProps {
  children: ReactNode;
  userRole?: UserRole;
  userName?: string;
  userAvatar?: string;
  showFooter?: boolean;
}

export function PageContainer({
  children,
  userRole = 'guest',
  userName,
  userAvatar,
  showFooter = true,
}: PageContainerProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header userRole={userRole} userName={userName} userAvatar={userAvatar} />
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}
