"use client";

import { LocateFixed } from "lucide-react";
import { toast } from "sonner";

import { useMap } from "@/hooks/use-map";

import { Button } from "./ui/button";
import { Spinner } from "./ui/spinner";

export function NavCenterLocation() {
  const { locateUser, isLocating } = useMap();

  async function handleCenterLocation() {
    const location = await locateUser();
    if (location == null) {
      toast.error("Nie udało się pobrać lokalizacji");
    }
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleCenterLocation}
      disabled={isLocating}
      tooltip="Wycentruj mapę"
    >
      {isLocating ? <Spinner /> : <LocateFixed />}
    </Button>
  );
}
