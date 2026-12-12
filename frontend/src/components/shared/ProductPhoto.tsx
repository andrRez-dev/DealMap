import { useState } from "react";

type Props = {
  photoUrl?: string | null;
  className?: string;
};

export default function ProductPhoto({ photoUrl, className = "" }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  if (!photoUrl) {
    return null;
  }

  const backgroundImage = `url(${JSON.stringify(photoUrl)})`;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`shrink-0 rounded-lg border border-[#e5ebe2] bg-white bg-contain bg-center bg-no-repeat ${className || "h-8 w-8"}`}
        style={{ backgroundImage }}
      />
      {isOpen && (
        <div
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setIsOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-2xl text-gray-900"
          >
            ×
          </button>
          <div
            className="h-[85vh] w-[90vw] max-w-6xl bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage }}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
