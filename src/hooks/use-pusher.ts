"use client";

import { useEffect, useCallback, useRef } from "react";
import { getPusherClient } from "@/lib/pusher-client";
import type { Channel } from "pusher-js";

export function usePusher<T = unknown>(
  channelName: string | null,
  eventName: string,
  callback: (data: T) => void
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const stableCallback = useCallback((data: T) => {
    callbackRef.current(data);
  }, []);

  useEffect(() => {
    if (!channelName) return;

    const pusher = getPusherClient();
    if (!pusher) return;

    let channel: Channel;
    try {
      channel = pusher.subscribe(channelName);
      channel.bind(eventName, stableCallback);
    } catch (error) {
      console.error("Pusher subscription error:", error);
      return;
    }

    return () => {
      try {
        channel.unbind(eventName, stableCallback);
        pusher.unsubscribe(channelName);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [channelName, eventName, stableCallback]);
}
