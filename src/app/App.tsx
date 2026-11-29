import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { LearnPage } from '../features/learn/LearnPage';
import { LessonPage } from '../features/lesson/LessonPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { Layout } from './Layout';
import { TabPage } from './TabPage';
import { TABS, type Tab } from './tabs';

function pageFor(tab: Tab) {
  if (tab.id === 'hoc') return <LearnPage tab={tab} />;
  if (tab.id === 'toi') return <ProfilePage tab={tab} />;
  return <TabPage tab={tab} />;
}

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/bai/:lessonId" element={<LessonPage />} />
        <Route element={<Layout />}>
          {TABS.map((tab) => (
            <Route key={tab.id} path={tab.path} element={pageFor(tab)} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
