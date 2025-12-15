import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchConversations,
  fetchMessages,
  setCurrentConversation,
  clearMessages as clearConvMessages,
  deleteMessages,
  downloadConversationPDF,
} from "../store/slice/ChatSlice";
import { Download, Trash2, CheckSquare, Square, Bot, EditIcon, PanelLeft } from "lucide-react";
import SettingSections from "../pages/user/SettingSections";

const Sidebar = () => {
  const dispatch = useDispatch();
  const { conversations = [], currentConversationId, conversationsLoading } = useSelector(
    (state) => state.chat
  );

  const [selectedIds, setSelectedIds] = useState([]);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Tooltip Component
  const Tooltip = ({ text, children }) => (
    <div className="group relative flex items-center">
      {children}
      <span className="absolute left-12 top-1/2 -translate-y-1/2 
      scale-0 group-hover:scale-100 transition bg-gray-700 text-white text-xs 
      px-2 py-1 rounded shadow-lg whitespace-nowrap z-50">
        {text}
      </span>
    </div>
  );

  // Load conversations on mount
  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);

  // Select conversation
  const handleSelectConversation = (id) => {
    dispatch(setCurrentConversation(id));
    dispatch(clearConvMessages());
    dispatch(fetchMessages(id));
  };

  // Toggle checkbox
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Multi delete
  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) {
      alert("Please select at least one conversation to delete.");
      return;
    }

    if (!window.confirm(`Delete ${selectedIds.length} selected conversation(s)?`)) return;

    dispatch(deleteMessages({ conversationIds: selectedIds }))
      .unwrap()
      .then(() => {
        setSelectedIds([]);
      });
  };

  return (
    <div className={`h-full p-4 flex flex-col border-r border-gray-700 transition-all duration-300 
      ${isCollapsed ? "w-16" : "w-64"} bg-gray-900 text-gray-200`}>

      <div className="flex mb-4 justify-between items-center">
        {!isCollapsed && (
          <Bot
            onClick={() => {
              dispatch(setCurrentConversation(null));
              dispatch(clearConvMessages());
              localStorage.removeItem("lastConversationId");
            }}
            className="h-9 w-9 hover:bg-gray-700 rounded-lg p-1 cursor-pointer text-gray-400"
          />
        )}
        <Tooltip text={isCollapsed ? "Open Sidebar" : "Close Sidebar"}>
          <PanelLeft
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 hover:bg-gray-700 text-gray-400 rounded-lg  p-1 " />
        </Tooltip>
      </div>

      {(isCollapsed && (
        <div className="flex-1 flex flex-col h-full justify-between items-center  "
        >
          {/* New Chat */}
          <button
            onClick={() => {
              dispatch(setCurrentConversation(null));
              dispatch(clearConvMessages());
              localStorage.removeItem("lastConversationId");
            }}
          >
            <EditIcon className="h-5 w-5 hover:bg-gray-700 rounded-lg  mt-2 " />
          </button>
        </div>
      )
      )}

      {(!isCollapsed && (
        <div className="flex flex-col flex-1 min-h-0 justify-between">
          {/* New Chat */}
          <button
            onClick={() => {
              dispatch(setCurrentConversation(null));
              dispatch(clearConvMessages());
              localStorage.removeItem("lastConversationId");
            }}
            className="w-full text-left flex gap-2 p-2  bg-gray-900 hover:bg-gray-700 rounded-lg font-normal transition"
          >
            <EditIcon className="h-5 w-5" /> <span> New Chat</span>
          </button>

          {/* Header */}
          <div className="content-end flex flex-col flex-1 mt-4 min-h-0">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-400 px-2">Chats</h2>
              {selectedIds.length > 0 && (
                <button
                  onClick={handleDeleteSelected}
                  className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-md transition"
                >
                  Delete ({selectedIds.length})
                </button>
              )}
            </div>


            <div className="flex flex-col flex-1 min-h-0 overflow-y-auto custom-scroll">
              {!conversationsLoading && conversations.length === 0 && (
                <p className="text-gray-500 px-2 text-sm">No chats yet</p>
              )}

              {!conversationsLoading &&
                conversations.map((conv) => {
                  const id = conv.conversationid;
                  const isSelected = selectedIds.includes(id);

                  return (
                    <div
                      key={id}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition  ${id === currentConversationId
                        ? "bg-gray-700 font-semibold"
                        : "hover:bg-gray-800"
                        }`}

                    >

                      {/* Checkbox */}
                      <button
                        onClick={() => toggleSelect(id)}
                        className="mr-2 text-gray-400 hover:text-white transition"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>

                      {/* Title */}
                      <button
                        onClick={() => handleSelectConversation(id)}
                        className="flex-1 text-left overflow-hidden whitespace-nowrap text-ellipsis"
                      >
                        {conv.title || "Untitled Chat"}
                      </button>

                      {/* Icons */}
                      <div className={` ${selectedIds.length > 0 ? "hidden" : "flex"}`} >
                        {/* Single Delete */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!window.confirm("Delete this conversation?")) return;

                            // If deleting current one, clear it
                            if (id === currentConversationId) {
                              dispatch(setCurrentConversation(null));
                              dispatch(clearConvMessages());
                            }

                            dispatch(deleteMessages({ conversationId: id }))
                              .unwrap()
                              .then(() => { });
                          }}
                          className="ml-2 text-gray-400 hover:text-red-500 transition"
                          title="Delete chat"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                        {/* Download */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Ensure messages for this conversation are loaded
                            // before attempting to generate/download the PDF.
                            dispatch(fetchMessages(id))
                              .unwrap()
                              .then(() => dispatch(downloadConversationPDF(id)))
                              .catch((err) => {
                                console.error("Failed to load messages for download:", err);
                                alert("Failed to load messages for download.");
                              });
                          }}
                          className="ml-2 text-gray-400 hover:text-green-500 transition"
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

      ))
      }


      {/* Settings */}
      <SettingSections
        onLogout={() => {
          localStorage.clear();
          window.location.reload();
        }}
        onDeleteAccount={(password) => {
          console.log("Deleting account with password:", password);
        }}
        onUpdatePersonalData={(data) => {
          console.log("Updated profile data:", data);
        }}
        isCollapsed={isCollapsed}
      />
    </div >
  );
};

export default Sidebar;
