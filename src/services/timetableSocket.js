import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

let client = null;

export function connectTimetableSocket(onUpdate) {
  client = new Client({
    webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
    reconnectDelay: 5000,

    onConnect: () => {
      client.subscribe("/topic/timetable-updates", (message) => {
        const event = JSON.parse(message.body);
        onUpdate(event);
      });
    },

    onStompError: (frame) => {
      console.error("STOMP error", frame);
    },
  });

  client.activate();

  return client;
}

export function disconnectTimetableSocket() {
  if (client) {
    client.deactivate();
    client = null;
  }
}