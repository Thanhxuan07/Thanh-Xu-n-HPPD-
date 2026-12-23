import React, { useEffect, useState } from 'react';
import type { GiftData } from './types/gift';
import { RecipientPage } from './pages/RecipientPage';
import { AdminPage } from './pages/AdminPage';

type Route = 'gift' | 'admin' | 'preview';

function detectRoute(): Route {
  if (typeof window === 'undefined') return 'gift';
  return window.location.pathname.startsWith('/admin') ? 'admin' : 'gift';
}

export function App() {
  const [route, setRoute] = useState<Route>(detectRoute);
  const [previewDraft, setPreviewDraft] = useState<GiftData | null>(null);

  useEffect(() => {
    const onPop = () => setRoute(detectRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (next: Route) => {
    setRoute(next);
    if (next === 'admin') {
      window.history.pushState({}, '', '/admin');
    } else if (next === 'gift') {
      setPreviewDraft(null);
      window.history.pushState({}, '', '/');
    }
  };

  if (route === 'admin') {
    return (
      <AdminPage
        onBackToSite={() => navigate('gift')}
        onPreviewDraft={(draft) => {
          setPreviewDraft(draft);
          setRoute('preview');
        }}
      />
    );
  }

  if (route === 'preview' && previewDraft) {
    return (
      <RecipientPage
        previewGift={previewDraft}
        onExitPreview={() => setRoute('admin')}
        onOpenAdmin={() => navigate('admin')}
      />
    );
  }

  return <RecipientPage onOpenAdmin={() => navigate('admin')} />;
}

export default App;
