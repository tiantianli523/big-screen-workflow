import React from 'react';
import { ScaleStage } from './components/ScaleStage';
import { DashboardPage } from './pages/DashboardPage';
import { SelfServicePage } from './pages/self-service/SelfServicePage';

const params = new URLSearchParams(window.location.search);
const isSelfService = window.location.pathname.startsWith('/self-service')
  || params.get('screen') === 'self-service';

export default function App() {
  return (
    <ScaleStage>
      {isSelfService ? <SelfServicePage /> : <DashboardPage />}
    </ScaleStage>
  );
}
