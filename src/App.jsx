import { lazy, Suspense } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { LabProvider } from "./context/LabContext";
import { useLab } from "./context/labState";
import CursorGlow from "./components/CursorGlow";
import CornerDancer from "./components/CornerDancer";
import SkillSnake from "./components/SkillSnake";
import CommandMenu from "./components/CommandMenu";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import LeetCodeSection from "./components/LeetCodeSection";
import Experience from "./components/Experience";
import CurrentlyWorkingOn from "./components/CurrentlyWorkingOn";
import Learning from "./components/Learning";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

const Lab = lazy(() => import("./components/Lab"));

function PortfolioShell() {
  const { labOpen, closeLab } = useLab();

  return (
    <div className="min-h-screen w-full relative">
      <CursorGlow />
      <SkillSnake />
      <CornerDancer />
      <CommandMenu />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <LeetCodeSection />
        <Experience />
        <CurrentlyWorkingOn />
        <Learning />
        <Contact />
      </main>
      <Footer />
      {labOpen && (
        <Suspense fallback={null}>
          <Lab onClose={closeLab} />
        </Suspense>
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LabProvider>
        <PortfolioShell />
      </LabProvider>
    </ThemeProvider>
  );
}

export default App;
