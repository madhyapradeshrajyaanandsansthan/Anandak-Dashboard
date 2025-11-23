'use client';

import { Inter } from 'next/font/google';
import Link from 'next/link';
import { BarChart3, Database, TrendingUp, BrainCircuit, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const inter = Inter({ subsets: ['latin'] });

function DashboardNav() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <>
      {/* Institutional Header */}
      <header className="bg-[#E8DCC4] border-b" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center gap-3">
              <img 
                src="/mp-logo.svg" 
                alt="राज्य आनंद संस्थान"
                className="h-14 w-14 object-contain"
                style={{ display: 'block' }}
              />
              <div className="flex flex-col">
                <span className="text-lg font-bold text-gray-800" style={{ fontFamily: 'Poppins, sans-serif' }}>राज्य आनंद संस्थान</span>
                <span className="text-sm text-gray-700" style={{ fontFamily: 'Poppins, sans-serif' }}>मध्यप्रदेश शासन</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-lg font-semibold text-gray-800" style={{ fontFamily: 'Poppins, sans-serif' }}>Indian Institute of Technology, Kharagpur</span>
                <span className="text-sm text-gray-700" style={{ fontFamily: 'Poppins, sans-serif' }}>भारतीय प्रौद्योगिकी संस्थान, खड़गपुर</span>
              </div>
              <img 
                src="/iitkgp.svg" 
                alt="IIT Kharagpur"
                className="h-14 w-14 object-contain"
                style={{ display: 'block' }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-6">
              <h2 className="text-lg font-bold text-gray-900">Anandak Dashboard</h2>
              <div className="hidden md:flex gap-2">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    {t.nav.overview}
                  </Button>
                </Link>
                <Link href="/dashboard/analytics">
                  <Button variant="ghost" size="sm">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    {t.nav.advanced}
                  </Button>
                </Link>
                <Link href="/dashboard/data">
                  <Button variant="ghost" size="sm">
                    <Database className="h-4 w-4 mr-2" />
                    {t.nav.allData}
                  </Button>
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Languages className="h-4 w-4 mr-2" />
                    {language === 'en' ? 'English' : 'हिंदी'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setLanguage('en')}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLanguage('hi')}>
                    हिंदी
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Link href="https://anandak-assessment.vercel.app/" target="_blank">
                <Button variant="ghost" size="sm">
                  <BrainCircuit className="h-4 w-4 mr-2" />
                  {t.nav.assessment}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <div className={inter.className}>
        <DashboardNav />
        {children}
      </div>
    </LanguageProvider>
  );
}
