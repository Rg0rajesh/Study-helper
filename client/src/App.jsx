import { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import BackgroundBlobs from './components/BackgroundBlobs';
import PageTransition from './components/PageTransition';
import GeneratePage from './pages/GeneratePage';
import StudyPage from './pages/StudyPage';
import LandingPage from './pages/LandingPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const [studySet, setStudySet] = useState(null);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-paper-bg dark:bg-board-bg">
      <BackgroundBlobs />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
          <Route
            path="/generate"
            element={
              <PageTransition>
                <GeneratePage onGenerated={setStudySet} />
              </PageTransition>
            }
          />
          <Route
            path="/study"
            element={
              <PageTransition>
                <StudyPage studySet={studySet} />
              </PageTransition>
            }
          />
          <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
