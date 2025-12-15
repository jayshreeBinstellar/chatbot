
import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Download, MoreVertical, Trash2 } from "lucide-react";
import {
  setCurrentConversation,
  clearMessages as clearConvMessages,
  deleteMessages,
  downloadConversationPDF,
} from "../store/slice/ChatSlice";

const Header = () => {

  const dispatch = useDispatch();//redux dispatch
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);//dropdown state
  const dropdownRef = useRef(null);//ref for dropdown

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  //get current conversation id from redux or localstorage
  const currentConversationId = useSelector((state) => state.chat.currentConversationId);
  const conversationId = currentConversationId || localStorage.getItem("lastConversationId");

  const handleDelete = () => {//delete conversation
    if (conversationId) {
      dispatch(deleteMessages({ conversationId }));//delete conversation action dispatch 
      dispatch(setCurrentConversation(null)); //reset current conversation 
      dispatch(clearConvMessages());//clear messages
      localStorage.removeItem("lastConversationId");//remove from localstorage 
    }
    setIsDropdownOpen(false);//close dropdown
  };

  const handleDownload = () => { //download conversation as pdf
    if (conversationId) {
      dispatch(downloadConversationPDF(conversationId));//download action dispatch
    }
    setIsDropdownOpen(false);//close dropdown
  };

  return (
    <header className="w-full bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-gray-200">AI Assistant</h1>

      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            dispatch(setCurrentConversation(null));//reset current conversation
            dispatch(clearConvMessages());//clear messages
            localStorage.removeItem("lastConversationId");//remove from localstorage
          }}
          className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition">
          + New Chat
        </button>

        {conversationId && (
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}//toggle dropdown
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 transition"
            >
              <MoreVertical size={16} />
            </button>
            {isDropdownOpen && (
              <div ref={dropdownRef} className="absolute right-0 mt-2 w-32 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
                <button 
                  onClick={handleDelete}//delete conversation 
                  className="w-full flex justify-between text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded-t-lg"
                >
                  Delete <Trash2 className=" h-5" />
                </button>
                <button
                  onClick={handleDownload}//download conversation as pdf
                  className="w-full  flex justify-between text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded-b-lg"
                >
                  Download  <Download className=" h-5" />
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </header>
  )
}

export default Header;