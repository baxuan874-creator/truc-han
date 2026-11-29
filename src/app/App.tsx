import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { ProfilePage } from '../features/profile/ProfilePage';
import { Layout } from './Layout';
import { TabPage } from './TabPage';
import { TABS } from './tabs';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          {TABS.map((tab) => (
            <Route
              key={tab.id}
              path={tab.path}
              element={tab.id === 'toi' ? <ProfilePage tab={tab} /> : <TabPage tab={tab} />}
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
