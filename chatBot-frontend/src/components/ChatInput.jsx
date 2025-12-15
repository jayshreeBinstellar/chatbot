import { CameraIcon, Loader2 } from "lucide-react";
import { useRef, useEffect, useState } from "react";

const ChatInput = ({ input, setInput, handleSubmit, aiLoading }) => {
  const textareaRef = useRef(null);// Ref for the textarea element
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"; // Reset height
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`; // Set height based on content, max 200px
    }
  }, [input]);
  //enter to submit form
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit?.();
    }
  };

  const onCameraClick = (e) => {
    e.preventDefault();
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const onFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setSelectedFile(file);
  };

  return (
    <div className="bg-gradient-to-t from-gray-900 to-transparent p-4 mb-7">
      <div className="max-w-4xl mx-auto overflow-y-auto">
        <form onKeyDown={handleKeyDown} onSubmit={async (e) => {
          e.preventDefault();
          if (typeof handleSubmit === 'function') {
            await handleSubmit(input, selectedFile);
            // clear selected file and preview after submit
            if (previewUrl) {
              URL.revokeObjectURL(previewUrl);
              setPreviewUrl(null);
              setSelectedFile(null);
            }
          }
        }}>
          <div className="flex items-end gap-3 bg-gray-800 border border-gray-700 rounded-2xl p-3 shadow-lg">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message Health Assistant..."
              disabled={aiLoading}
              className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 focus:outline-none text-sm resize-none overflow-y-auto min-h-[40px] max-h-[200px]"
              rows={1}
            />
            <div className="flex  justify-between gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onFileChange}
                className="hidden"
              />

              <button
                onClick={onCameraClick}
                className=" text-gray-500 mb-1 rounded-xl text-sm font-medium transition flex items-center justify-center self-end"
              >
                <CameraIcon />
              </button>
              <button
                type="submit"
                disabled={(!input.trim() && !selectedFile) || aiLoading}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-xl text-sm font-medium transition flex items-center justify-center self-end"
              >
                {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send"}
              </button>
            </div>
          </div>
        </form>
      </div>
      {previewUrl && (
        <div className="max-w-4xl mx-auto mt-3">
          <div className="flex items-center gap-3">
            <div className="w-40 h-40 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0 shadow-lg border border-gray-600">
              <img src={previewUrl} alt="preview" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); setSelectedFile(null); }}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition"
              >
                Remove
              </button>
              <div className="text-sm text-gray-400">Image attached (will be sent with your message)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInput;
