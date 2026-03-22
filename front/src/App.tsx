import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import M3 from './theme/M3/M3';
import SplashScreen from './pages/SplashScreen';
import RegistrationScreen from './pages/RegistrationScreen';
import AfishaScreen from './pages/AfishaScreen';
import LikesScreen from './pages/LikesScreen';
import ChatsListScreen from './pages/ChatsListScreen';
import ChatScreen from './pages/ChatScreen';
import SupportChatScreen from './pages/SupportChatScreen';
import ProfileScreen from './pages/ProfileScreen';
import CompanionProfileScreen from './pages/CompanionProfileScreen';
import EventDetailScreen from './pages/EventDetailScreen';
import GroupsScreen from './pages/GroupsScreen';
import GroupChatScreen from './pages/GroupChatScreen';
import MainLayout from './components/MainLayout';
import './index.css';

export default function App() {
  return (
    <M3>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/register" element={<RegistrationScreen />} />
          <Route element={<MainLayout />}>
            <Route path="/afisha" element={<AfishaScreen />} />
            <Route path="/likes" element={<LikesScreen />} />
            <Route path="/chats" element={<ChatsListScreen />} />
            <Route path="/chats/:id" element={<ChatScreen />} />
            <Route path="/support" element={<SupportChatScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/events/:id" element={<EventDetailScreen />} />
            <Route path="/profile/:userId" element={<CompanionProfileScreen />} />
            <Route path="/groups" element={<GroupsScreen />} />
            <Route path="/groups/:id" element={<GroupsScreen />} />
            <Route path="/group-chats/:groupChatId" element={<GroupChatScreen />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </M3>
  );
}
