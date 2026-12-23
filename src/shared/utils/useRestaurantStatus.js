import { useEffect, useState } from "react";
import { baseUri } from "@shared/config/api";

export function useRestaurantStatus() {
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await baseUri.get("/api/settings/restaurant-status");
        if (active) {
          setIsOpen(Boolean(res.data?.isOpen));
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchStatus();
    return () => {
      active = false;
    };
  }, []);

  return { isOpen, isLoading };
}
