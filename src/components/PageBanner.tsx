interface PageBannerProps {
  image: string;
  alt: string;
  subtitle: string;
  title: string;
}

export function PageBanner({ image, alt, subtitle, title }: PageBannerProps) {
  return (
    <div className="about-banner">
      <img src={image} alt={alt} className="about-image" />
      <div className="about-div">
        <p>{subtitle}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
}
