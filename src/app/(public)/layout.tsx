import SiteFooter from "@/components/public/SiteFooter";
import SiteHeader from "@/components/public/SiteHeader";
import EnquiryChat from "@/components/public/EnquiryChat";
import { PrivacyNotice, ScrollMotion, SiteControls } from "@/components/public/SiteControls";
import "@fontsource-variable/manrope";
import "@fontsource-variable/outfit";
import { services, serviceHref } from "@/lib/services";
import "./experience.css";

const serviceLinks = services.map(({ title, summary, slug }) => ({ name: title, detail: summary, href: serviceHref(slug) }));

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-site" id="top">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader serviceLinks={serviceLinks} />
      <main id="main-content">{children}</main>
      <SiteFooter />
      <SiteControls />
      <EnquiryChat />
      <PrivacyNotice />
      <ScrollMotion />
    </div>
  );
}
