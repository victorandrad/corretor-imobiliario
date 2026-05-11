'use client';

import { AppProvider, useAppContext } from '@/context/AppContext';
import Nav from './layout/Nav';
import Home from './sections/Home';
import Search from './property/Search';
import Details from './property/Details';
import Intro from './layout/Intro';

function AppShell() {
  const { ready, screen, activeProp } = useAppContext();
  return (
    <div>
      <Intro />
      <Nav />
      {ready && screen === 'home'    && <Home />}
      {ready && screen === 'search'  && <Search />}
      {ready && screen === 'details' && activeProp && <Details />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
