import Pusher from "pusher";

function createPusherServer() {
  if (
    !process.env.PUSHER_APP_ID ||
    !process.env.PUSHER_KEY ||
    !process.env.PUSHER_SECRET
  ) {
    return null;
  }
  return new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.PUSHER_KEY,
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER || "ap2",
    useTLS: true,
  });
}

export const pusherServer = createPusherServer();

export async function triggerEvent(channel: string, event: string, data: unknown) {
  if (!pusherServer) return;
  try {
    await pusherServer.trigger(channel, event, data);
  } catch (error) {
    console.error("Pusher trigger error:", error);
  }
}
