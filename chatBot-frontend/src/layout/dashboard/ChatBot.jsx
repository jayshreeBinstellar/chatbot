
import Header from '../../components/Header';
import Sidebar from '../../components/Sidebar';
import Footer from '../../components/Footer';
import ChatContent from '../../pages/user/ChatContent';

const ChatBot = () => {
  return (
    <div className="flex h-screen bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <Header />
        <ChatContent/>
        <Footer />
      </div>
    </div>
  );
};

export default ChatBot;
