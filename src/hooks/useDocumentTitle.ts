import { useEffect } from 'react';
import { APP_INFO } from '../constants';

export function useDocumentTitle(pageTitle?: string): void {
  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} — ${APP_INFO.name}` : `${APP_INFO.name} — ${APP_INFO.tagline}`;
  }, [pageTitle]);
}
