import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

let stompClient = null;

export function connectNotificationSocket(onNotification) {
  stompClient = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
    reconnectDelay: 5000,
    onConnect: () => {
      stompClient.subscribe("/topic/notifications", (message) => {
        const notification = JSON.parse(message.body);
        onNotification(notification);
      });
    },
    onStompError: (frame) => {
      console.error("STOMP error:", frame);
    },
  });

  stompClient.activate();

  return stompClient;
}

export function disconnectNotificationSocket() {
  if (stompClient) {
    stompClient.deactivate();
    stompClient = null;
  }
}