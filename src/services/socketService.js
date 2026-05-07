import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

let stompClient = null;

export function connectNotifications(onNotificationReceived) {
  const socket = new SockJS("http://localhost:8080/ws");

  stompClient = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 5000,
    onConnect: () => {
      stompClient.subscribe("/topic/notifications", (message) => {
        const notification = JSON.parse(message.body);
        onNotificationReceived(notification);
      });
    },
    onStompError: (frame) => {
      console.error("STOMP error:", frame);
    },
  });

  stompClient.activate();
}

export function disconnectNotifications() {
  if (stompClient) {
    stompClient.deactivate();
  }
}