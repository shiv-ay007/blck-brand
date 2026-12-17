import { Link } from 'react-router-dom';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import SliderImport from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import Hero3DCoin from './Hero3DCoin';
import { useGetActiveBannersQuery } from '../../store/api/bannerApi.js';
import './HeroSection.css';

const Slider = SliderImport.default || SliderImport;

export default function HeroSection() {
  const { data: bannersRes, isLoading } = useGetActiveBannersQuery();
  const banners = bannersRes?.data || [];

  const sliderSettings = {
    dots: banners.length > 1,
    arrows: false,
    infinite: banners.length > 1,
    autoplay: banners.length > 1,
    autoplaySpeed: 5000,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    pauseOnHover: false,
  };

  const renderBannerSlide = (banner) => {
    const isVideo = banner.media?.resourceType === 'video';
    const mediaUrl = banner.media?.url;

    return (
      <div key={banner._id} className="relative w-full minimal-hero__slide">
        <div className="minimal-hero__stage">
          {isVideo ? (
            <video
              className="minimal-hero__photo"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
            >
              <source src={mediaUrl} type="video/mp4" />
            </video>
          ) : (
            <img
              src={mediaUrl}
              alt="BLCK Official — Premium & Comfortable Streetwear Socks in India"
              fetchPriority="high"
              decoding="async"
              className="minimal-hero__photo"
            />
          )}

          {banner.bannerCoin && (
            <div className="minimal-hero__interaction">
              <Hero3DCoin />
            </div>
          )}
        </div>

        <div className="minimal-hero__scrim" aria-hidden="true" />

        <div className="minimal-hero__bottom">
          <Link className="minimal-hero__shop" to="/shop">
            <span>SHOP NOW</span>
            <ArrowUpRight size={15} strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <section className="minimal-hero flex items-center justify-center bg-[#041a20]" aria-label="BLCK hero section">
        <Loader2 size={28} className="animate-spin text-[#7CC5BE]" />
      </section>
    );
  }

  if (!banners.length) {
    return (
      <section className="minimal-hero bg-[#041a20]" aria-label="BLCK hero section">
        <div className="minimal-hero__scrim" aria-hidden="true" />
        <div className="minimal-hero__bottom">
          <Link to="/shop" className="minimal-hero__cta">
            <span>SHOP NOW</span>
            <ArrowUpRight size={15} strokeWidth={2.2} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="minimal-hero overflow-hidden" aria-label="BLCK hero section">
      {banners.length === 1 ? (
        renderBannerSlide(banners[0])
      ) : (
        <Slider {...sliderSettings} className="w-full h-full">
          {banners.map(renderBannerSlide)}
        </Slider>
      )}
    </section>
  );
}
