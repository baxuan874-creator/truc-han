import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { BadgesPage } from '../features/badges/BadgesPage';
import { TodayPage } from '../features/daily/TodayPage';
import { GardenPage } from '../features/garden/GardenPage';
import { GrammarDrill } from '../features/grammar/GrammarDrill';
import { GrammarList } from '../features/grammar/GrammarList';
import { GrammarPage } from '../features/grammar/GrammarPage';
import { LearnPage } from '../features/learn/LearnPage';
import { LessonPage } from '../features/lesson/LessonPage';
import { OutfitProvider } from '../features/mascot/OutfitProvider';
import { KhoPage } from '../features/story/KhoPage';
import { StoryPage } from '../features/story/StoryPage';
import { NotebookPage } from '../features/notebook/NotebookPage';
import { DrillPage } from '../features/practice/DrillPage';
import { PinyinTablePage } from '../features/practice/PinyinTablePage';
import { PracticePage } from '../features/practice/PracticePage';
import { SpeakPage } from '../features/practice/SpeakPage';
import { TonePage } from '../features/practice/TonePage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { ReviewPage } from '../features/review/ReviewPage';
import { ReviewTab } from '../features/review/ReviewTab';
import { ShopPage } from '../features/shop/ShopPage';
import { WardrobePage } from '../features/shop/WardrobePage';
import { CollectionPage } from '../features/garden/CollectionPage';
import { TestPage } from '../features/unit/TestPage';
import { WeakPage } from '../features/unit/WeakPage';
import { CharPage } from '../features/write/CharPage';
import { WritePage } from '../features/write/WritePage';
import { Layout } from './Layout';
import { TabPage } from './TabPage';
import { TABS, type Tab } from './tabs';

function pageFor(tab: Tab) {
  if (tab.id === 'hoc') return <LearnPage tab={tab} />;
  if (tab.id === 'on') return <ReviewTab tab={tab} />;
  if (tab.id === 'luyen') return <PracticePage tab={tab} />;
  if (tab.id === 'kho') return <KhoPage tab={tab} />;
  if (tab.id === 'toi') return <ProfilePage tab={tab} />;
  return <TabPage tab={tab} />;
}

export function App() {
  return (
    <OutfitProvider>
      <HashRouter>
        <Routes>
          <Route path="/bai/:lessonId" element={<LessonPage />} />
          <Route path="/kiem-tra/:unitId" element={<TestPage />} />
          <Route path="/on-unit/:unitId" element={<WeakPage />} />
          <Route path="/luyen/nghe/:drillId" element={<DrillPage />} />
          <Route path="/luyen/doc" element={<SpeakPage key="doc" />} />
          <Route path="/luyen/may-nghe" element={<SpeakPage key="may-nghe" machine />} />
          <Route path="/luyen/viet/:char" element={<CharPage />} />
          <Route path="/doc/:storyId" element={<StoryPage />} />
          <Route path="/ngu-phap/:grammarId/luyen" element={<GrammarDrill />} />
          <Route path="/on/lam" element={<ReviewPage />} />
          <Route path="/on/loi" element={<NotebookPage />} />
          <Route element={<Layout />}>
            {TABS.map((tab) => (
              <Route key={tab.id} path={tab.path} element={pageFor(tab)} />
            ))}
            <Route path="/luyen/bang-pinyin" element={<PinyinTablePage />} />
            <Route path="/luyen/thanh" element={<TonePage />} />
            <Route path="/luyen/viet" element={<WritePage />} />
            <Route path="/ngu-phap" element={<GrammarList />} />
            <Route path="/ngu-phap/:grammarId" element={<GrammarPage />} />
            <Route path="/hom-nay" element={<TodayPage />} />
            <Route path="/vuon" element={<GardenPage />} />
            <Route path="/cua-hang" element={<ShopPage />} />
            <Route path="/tu-do" element={<WardrobePage />} />
            <Route path="/so-suu-tam" element={<CollectionPage />} />
            <Route path="/huy-hieu" element={<BadgesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </OutfitProvider>
  );
}
