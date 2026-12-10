import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  BrowserMultiFormatReader,
  type IScannerControls,
} from "@zxing/browser";
import { Camera, X } from "lucide-react";

type Props = {
  onClose: () => void;
  onDetected: (barcode: string) => void;
};

export default function BarcodeScanner({ onClose, onDetected }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");
  const [isCameraReady, setIsCameraReady] = useState(false);

  useEffect(() => {
    if (error) {
      toast.error(error, {
        id: "barcode-scanner-error",
      });
    }
  }, [error]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    let controls: IScannerControls | undefined;
    let stream: MediaStream | undefined;
    let isCancelled = false;
    let isDetected = false;
    let startupTimeout: number | undefined = window.setTimeout(() => {
      if (
        !isCancelled &&
        video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
      ) {
        setError(
          "The camera did not start. Check camera permissions and try again.",
        );
      }
    }, 8000);
    const handlePlaying = () => {
      setIsCameraReady(true);
      if (startupTimeout !== undefined) {
        window.clearTimeout(startupTimeout);
        startupTimeout = undefined;
      }
    };
    video.addEventListener("playing", handlePlaying);

    const reader = new BrowserMultiFormatReader();
    void (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error(
            "Camera access requires HTTPS or localhost and a supported browser.",
          );
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
        });
        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        controls = await reader.decodeFromStream(
          stream,
          video,
          (result, _decodeError, scannerControls) => {
            if (!result || isDetected) {
              return;
            }

            const barcode = result.getText();
            if (!/^\d{8,13}$/.test(barcode)) {
              setError("This code is not a valid product barcode. Try again.");
              return;
            }

            isDetected = true;
            scannerControls.stop();
            onDetected(barcode);
          },
        );
        if (isCancelled) {
          controls.stop();
        }
      } catch (scanError: unknown) {
        if (startupTimeout !== undefined) {
          window.clearTimeout(startupTimeout);
          startupTimeout = undefined;
        }
        if (!isCancelled) {
          setError(
            scanError instanceof Error
              ? `Unable to access the camera: ${scanError.message}`
              : "Unable to access the camera.",
          );
        }
        stream?.getTracks().forEach((track) => track.stop());
      }
    })();

    return () => {
      isCancelled = true;
      video.removeEventListener("playing", handlePlaying);
      if (startupTimeout !== undefined) {
        window.clearTimeout(startupTimeout);
      }
      if (controls) {
        controls.stop();
      } else {
        stream?.getTracks().forEach((track) => track.stop());
      }
    };
  }, [onDetected]);

  return (
    <div
      className="fixed inset-0 z-2000 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="barcode-scanner-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="barcode-scanner-title"
            className="text-lg font-semibold text-[#26332a]"
          >
            Scan product barcode
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close barcode scanner"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="mt-4 overflow-hidden rounded-xl bg-black">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="aspect-video w-full object-cover"
          />
        </div>
        <p className="mt-3 text-sm text-gray-600">
          <Camera className="mr-1 inline-block" size={16} aria-hidden="true" />
          {isCameraReady
            ? "Point the camera at the barcode."
            : "Starting camera…"}
        </p>
      </div>
    </div>
  );
}
