import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import '@fontsource/titan-one';
import '@fontsource-variable/rubik';
import '@/styles/variables.css';
import '@/styles/base.css';
import '@/i18n';
import { queryClient } from '@/config/queryClient';
import { AuthProvider } from '@/features/auth';
import { HouseholdProvider } from '@/features/household';
import { checkForUpdate } from '@/utils/checkForUpdate';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HouseholdProvider>
          <App />
        </HouseholdProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>
);

void CapacitorUpdater.notifyAppReady();
void checkForUpdate();
