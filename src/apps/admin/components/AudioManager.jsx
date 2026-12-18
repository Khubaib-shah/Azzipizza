import { useEffect } from "react";
import { initNotificationAudio } from "@shared/utils/notification-utils";
import NotificationSound from "/notification-sound.wav";

const AudioManager = () => {
  useEffect(() => {
    const audio = initNotificationAudio(NotificationSound);
    let primed = false;

    const cleanup = () => {
      window.removeEventListener("click", primeAudio);
      window.removeEventListener("touchstart", primeAudio);
      window.removeEventListener("keydown", primeAudio);
    };

    const primeAudio = () => {
      if (primed) return;
      audio.muted = true;
      audio
        .play()
        .then(() => {
          primed = true;
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
          cleanup();
        })
        .catch(() => {
          audio.muted = false;
          // Keep listeners active until a valid user gesture unlocks audio
        });
    };

    window.addEventListener("click", primeAudio);
    window.addEventListener("touchstart", primeAudio, { passive: true });
    window.addEventListener("keydown", primeAudio);

    return cleanup;
  }, []);

  return null;
};

export default AudioManager;
