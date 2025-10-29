interface LogoProcessorProps {
  src: string;
  alt: string;
  className?: string;
}

const LogoProcessor = ({ src, alt, className }: LogoProcessorProps) => {
  return (
    <img
      src={src}
      alt={alt}
      className={`object-contain logo-glow ${className ?? ''}`}
    />
  );
};

export default LogoProcessor;