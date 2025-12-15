import { Bot, User, Clipboard, Check, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";


const ChatMessage = ({ role, text, summary, actionSteps, type, created_at, disclaimer, image }) => {
    const isUser = role === "user";
    const [copied, setCopied] = useState(false);

    // const { displayText, isTyping, messages } = useSelector((state) => state.chat);

    const formattedTime = created_at ? new Date(created_at).toLocaleString() : null;

    // const isTypingMessage =
    //     role === "assistant" &&
    //     messages.length > 0 &&
    //     messages[messages.length - 1]?.text === "" &&
    //     isTyping;

    const handleCopy = async () => {
        let fullText = "";

        if (text) fullText += `\n${text}\n\n`;
        if (summary) fullText += `Summary:\n${summary}\n\n`;

        if (actionSteps && actionSteps.length > 0) {
            fullText += `Action Steps:\n`;
            actionSteps.forEach((step, idx) => {
                fullText += `${idx + 1}. ${step}\n`;
            });
            fullText += `\n`;
        }

        if (type) fullText += `Type: ${type}\n`;

        try {
            if (navigator?.clipboard?.writeText) {
                await navigator.clipboard.writeText(fullText.trim());
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = fullText.trim();
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                textarea.remove();
            }

            setCopied(true);
            setTimeout(() => setCopied(false), 1000);
        } catch (error) {
            console.error("Copy failed", error);
        }
    };


    return (
        <div
            className={`flex gap-3 mb-4 mt-4 animate-fade-in ${isUser ? "flex-row-reverse" : "flex-row"
                }`}
        >
            <div
                className={`flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg ${isUser
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100"
                    }`}
            >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>

            <div className={`relative flex flex-col gap-2 max-w-[80%] ${isUser ? "items-end" : ""}`}>
                <div
                    className={`rounded-2xl px-4 py-2.5 relative ${isUser
                        ? "bg-blue-600 text-white rounded-tr-sm"
                        : "bg-gray-100 text-gray-900 rounded-tl-sm dark:bg-gray-700 dark:text-gray-100"
                        }`}
                >
                    <div className="text-sm leading-relaxed prose-sm">
                        {image && (
                            <img
                                src={image}
                                alt="uploaded"
                                style={{ width: "200px", borderRadius: "10px" }}
                            />
                        )}
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text || ""}</ReactMarkdown>
                    </div>
                </div>

                {!isUser && summary && (
                    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs dark:bg-green-900/20 dark:border-green-800">
                        <p className="font-medium text-green-700 mb-1 dark:text-green-400">Summary</p>
                        <div className="text-gray-700 dark:text-gray-300">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{summary}</ReactMarkdown>
                        </div>
                    </div>
                )}


                {!isUser && actionSteps?.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-xs dark:bg-blue-900/20 dark:border-blue-800">
                        <p className="font-medium text-blue-700 mb-2 dark:text-blue-400">Action Steps</p>
                        <ul className="space-y-1 list-disc pl-5">
                            {actionSteps.map((step, idx) => (
                                <li key={idx} className="text-gray-700 dark:text-gray-300">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{step}</ReactMarkdown>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {!isUser && disclaimer && (
                    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs dark:bg-red-900/20 dark:border-red-800">
                        <p className="font-medium text-red-700 mb-1 dark:text-red-400">disclaimer</p>
                        <div className="text-gray-700 dark:text-gray-300">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{disclaimer}</ReactMarkdown>
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 px-1">
                    <div>
                        {!isUser && type && (
                            <span className="px-2 py-0.5 bg-gray-200 rounded-full dark:bg-gray-700">
                                {type}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handleCopy(text)}
                            className="opacity-70 hover:opacity-100 transition"
                        >
                            {copied ? <Check size={16} className="text-gray-500" /> : <Clipboard size={16} />}
                        </button>

                        <span>{formattedTime}</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ChatMessage;
