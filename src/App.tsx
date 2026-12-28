import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { LighthouseDetailPage } from './pages/LighthouseDetailPage';
import { LighthousesPage } from './pages/LighthousesPage';
import { ListsPage } from './pages/ListsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lighthouses/" element={<LighthousesPage />} />
        <Route path="/lighthouses" element={<LighthousesPage />} />
        <Route path="/lighthouses/:id/" element={<LighthouseDetailPage />} />
        <Route path="/lighthouses/:id" element={<LighthouseDetailPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsPage />} />
        <Route path="/lists" element={<ListsPage />} />
        <Route path="/lists/:id/" element={<ListsPage />} />
        <Route path="/lists/:id" element={<ListsPage />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/regions/:id" element={<GroupPage kind="region" />} />
        <Route path="/architectures/:id/" element={<GroupPage kind="architecture" />} />
        <Route path="/architectures/:id" element={<GroupPage kind="architecture" />} />
        <Route path="/lenses/:id/" element={<GroupPage kind="lens" />} />
        <Route path="/lenses/:id" element={<GroupPage kind="lens" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/eras/:id" element={<GroupPage kind="era" />} />
        <Route path="/statuses/:id/" element={<GroupPage kind="status" />} />
        <Route path="/statuses/:id" element={<GroupPage kind="status" />} />
        <Route path="/countries/:id/" element={<GroupPage kind="country" />} />
        <Route path="/countries/:id" element={<GroupPage kind="country" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
