type LoginFooterProps = {
  copyright: string;
};

export function LoginFooter({ copyright }: LoginFooterProps) {
  return (
    <footer className="relative flex items-center justify-center border-t border-[#2E3940] px-6 py-6 md:h-[91px] md:px-[90px] md:py-0">
      <p className="text-center font-alt text-base font-bold leading-6 text-white">{copyright}</p>
    </footer>
  );
}
