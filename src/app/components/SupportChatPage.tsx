import { useEffect, useRef } from "react";
import ChatPage from "./ChatPage";
import type { AppProps } from "../types";

export default function SupportChatPage(props: AppProps) {
  const { currentUser, onStartChat, chats, selectedChatId, navigateToChat } = props;
  const startedRef = useRef(false);

  useEffect(() => {
    if (!currentUser || startedRef.current) return;
    const supportChat = chats?.find(
      (c) =>
        c.participantId === "support" &&
        Array.isArray(c.participants) &&
        c.participants.includes(currentUser.id) &&
        !c.deleted
    );
    if (supportChat) {
      if (navigateToChat && selectedChatId !== supportChat.id) {
        navigateToChat(supportChat.id);
      }
      return;
    }
    startedRef.current = true;
    onStartChat("support", "Служба поддержки", "Чат с поддержкой");
  }, [currentUser, chats, onStartChat, navigateToChat, selectedChatId]);

  return <ChatPage {...props} />;
}
