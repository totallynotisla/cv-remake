import { useMemo, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import type { Splide } from "@splidejs/splide";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { SlideTrack, Slider, SliderItem, type SliderOptions } from "./Slider";

type Props = {
  name: string;
  images: string[];
  selected: number;
  onSelect: (index: number) => void;
};

const control = "grid size-12 place-items-center rounded-[4px] transition-colors hover:bg-bone-white/15 disabled:opacity-30";

export default function Lightbox({ name, images, selected, onSelect }: Props) {
  const slider = useRef<Splide | null>(null);
  const initial = useRef(selected);
  const options = useMemo<SliderOptions>(() => ({
    start: initial.current,
    arrows: false,
    pagination: false,
    keyboard: "global",
    drag: images.length > 1,
    speed: 320,
    label: name,
  }), [images.length, name]);

  return (
    <>
        <div className="flex items-center justify-between gap-3">
          <Dialog.Title className="font-mono text-sm">{name}</Dialog.Title>
          <div className="flex shrink-0 items-center gap-2">
            <a href={images[selected]} download aria-label="Download image" className={control}>
              <Download aria-hidden size={20} />
            </a>
            <Dialog.Close aria-label="Close gallery" className={control}>
              <X aria-hidden size={22} />
            </Dialog.Close>
          </div>
        </div>
        <Slider
          className="min-h-0 flex-1"
          options={options}
          fn={(instance) => {
            slider.current = instance;
            instance.on("move", onSelect);
          }}
        >
          <SlideTrack className="h-full">
            {images.map((src, index) => (
              <SliderItem key={src} className="relative h-full">
                <Image src={src} alt={`${name} preview ${index + 1}`} fill sizes="100vw" className="object-contain" />
              </SliderItem>
            ))}
          </SlideTrack>
        </Slider>
        {images.length > 1 && (
          <div className="flex items-center justify-center gap-6">
            <button type="button" className={control} disabled={selected === 0} onClick={() => slider.current?.go("<")} aria-label="Previous image">
              <ChevronLeft aria-hidden />
            </button>
            <span className="font-mono text-sm tabular-nums" aria-live="polite">{selected + 1} / {images.length}</span>
            <button type="button" className={control} disabled={selected === images.length - 1} onClick={() => slider.current?.go(">")} aria-label="Next image">
              <ChevronRight aria-hidden />
            </button>
          </div>
        )}
    </>
  );
}
