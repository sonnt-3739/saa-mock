import Image from "next/image";

const MAX_IMAGES = 5;

export function KudoCardImages({ images, alt }: { images: string[]; alt: string }) {
  if (images.length === 0) return null;
  return (
    <div data-testid="kudo-images" className="flex flex-wrap gap-4">
      {images.slice(0, MAX_IMAGES).map((url, index) => (
        <a
          key={`${url}-${index}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="block size-[88px] overflow-hidden rounded border border-[#998C5F] bg-white transition-[opacity,box-shadow] duration-200 hover:opacity-85 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00101A]"
        >
          <Image src={url} alt={`${alt} ${index + 1}`} width={88} height={88} unoptimized className="size-full object-cover" />
        </a>
      ))}
    </div>
  );
}
