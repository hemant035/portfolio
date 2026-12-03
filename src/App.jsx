import { useCallback, useEffect, useMemo, useState } from 'react';
import { portfolioData } from './data/portfolioData';
import { useTheme } from './hooks/useTheme';
import { useActiveSection } from './hooks/useActiveSection';
import { useScrollReveal } from './hooks/useScrollReveal';
import { Header } from './components/Header';
import { Home } from './components/Home';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Tools } from './components/Tools';
import { Services } from './components/Services';
import { Work } from './components/Work';
import { Companies } from './components/Companies';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { PdfViewerModal } from './components/PdfViewerModal';

export function App() {
  const { toggleTheme } = useTheme();
  const [pdfOpen, setPdfOpen] = useState(false);

  const sectionIds = useMemo(
    () => portfolioData.navLinks.map((link) => link.id),
    []
  );
  const { activeSection, isScrolled } = useActiveSection(sectionIds);

  const caseStudyPages = useMemo(() => {
    const featured = portfolioData.work.projects.find((p) => p.pdfUrl);
    return featured?.slides || [];
  }, []);

  const openPdfViewer = useCallback(() => setPdfOpen(true), []);
  const closePdfViewer = useCallback(() => setPdfOpen(false), []);

  useScrollReveal();

  // Apply accent color tokens and page title from portfolioData
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--first-hue', String(portfolioData.accent.hue));
    root.style.setProperty('--sat', portfolioData.accent.sat);
    root.style.setProperty('--lig', portfolioData.accent.lig);
    document.title = portfolioData.brand.pageTitle;
  }, []);

  return (
    <>
      <Header
        brand={portfolioData.brand}
        navLinks={portfolioData.navLinks}
        activeSection={activeSection}
        isScrolled={isScrolled}
        onToggleTheme={toggleTheme}
      />

      <main className="main">
        <Home data={portfolioData.home} onOpenPdf={openPdfViewer} />
        <About data={portfolioData.about} />
        <Skills data={portfolioData.skills} />
        <Tools data={portfolioData.tools} />
        <Services data={portfolioData.services} />
        <Work data={portfolioData.work} onOpenPdf={openPdfViewer} />
        <Companies data={portfolioData.companies} />
        <Contact data={portfolioData.contact} />
      </main>

      <Footer brand={portfolioData.brand} data={portfolioData.footer} />

      <PdfViewerModal
        isOpen={pdfOpen}
        pdfUrl={portfolioData.home.cvUrl}
        title="Safal International — Brand Case Study PDF"
        downloadName={portfolioData.home.cvDownloadName}
        pages={caseStudyPages}
        onClose={closePdfViewer}
      />
    </>
  );
}

export default App;
