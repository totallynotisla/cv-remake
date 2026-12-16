import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import Lightbox from "./Lightbox";

type Props = { name: string; images: string[] };

export default function Gallery({ name, images }: Props) {
  const [selected, setSelected] = useState(0);

  return (
    <div role="group" aria-label={`${name} gallery`}>
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            type="button"
            aria-label={`Enlarge ${name} image ${selected + 1}`}
            className="group relative block aspect-[8/5] w-full overflow-hidden rounded-2xl border border-bone-white/15 bg-obsidian focus-visible:outline-offset-4 active:opacity-90 md:rounded-image"
          >
            <Image
              key={images[selected]}
              src={images[selected]}
              alt={`${name} preview ${selected + 1}`}
              fill
              sizes="(min-width: 1280px) 730px, (min-width: 1024px) 58vw, 100vw"
              priority={selected === 0}
              className="object-contain duration-500 motion-safe:transition-transform motion-safe:group-hover:scale-[1.02]"
            />
            <span className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-[4px] bg-pure-black/80 text-bone-white transition-colors group-hover:bg-bone-white group-hover:text-obsidian md:bottom-5 md:right-5">
              <Maximize2 aria-hidden size={18} />
            </span>
          </button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[110] bg-pure-black/95" />
          <Dialog.Content
            data-lenis-prevent
            aria-describedby={undefined}
            className="fixed inset-0 z-[111] flex flex-col gap-4 p-4 text-bone-white md:p-8"
          >
            <Lightbox name={name} images={images} selected={selected} onSelect={setSelected} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {images.length > 1 && (
        <div className="mt-4 flex items-center gap-2 md:gap-3">
          {images.map((src, index) => (
            <button
              type="button"
              key={src}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className="relative h-11 w-[18%] max-w-20 overflow-hidden rounded-md border-2 border-transparent opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 aria-pressed:border-lavender aria-pressed:opacity-100 md:h-14"
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
