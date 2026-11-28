import { PageBanner } from "@/components/public/Editorial";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = buildMetadata({ title: "Privacy Policy", path: "/privacy-policy", description: "How Zenna Global Trade handles information shared through this website." });

export default function PrivacyPage() {
  return <>
    <PageBanner title="Privacy policy" description="How Zenna Global Trade handles information shared through this website." />
    <section className="section"><div className="wrap faq-page">
      <aside data-reveal><h2 className="subheading">On this page</h2><nav aria-label="Privacy policy sections">
        <a href="#information">Information you provide</a><a href="#use">How we use enquiries</a><a href="#storage">Privacy notice preference</a><a href="#providers">Service providers</a><a href="#questions">Contact us</a>
      </nav></aside>
      <div className="article rich">
        <section className="policy-section" id="information"><h2>Information you provide</h2><p>When you submit an enquiry, we collect the name, email address, company information and trade details you choose to share. An enquiry can also include answers from the guided chat and your optional business phone number.</p></section>
        <section className="policy-section" id="use"><h2>How we use enquiry information</h2><p>We use the information to respond to requests, prepare quotations and discuss products or shipments with you. Enquiries are stored in our database, and our email provider processes notifications to the Zenna trade desk.</p></section>
        <section className="policy-section" id="storage"><h2>Privacy notice preference</h2><p>When you select Accept, your browser stores that preference on the device so the notice stays closed. You can remove the preference by clearing this site’s data in your browser.</p></section>
        <section className="policy-section" id="providers"><h2>Service providers</h2><p>The site uses Neon to store enquiry and catalogue records, MailerSend to notify our trade desk and Cloudinary to store images uploaded by our team. If you contact us on WhatsApp, your use is also subject to WhatsApp’s own privacy terms.</p></section>
        <section className="policy-section" id="questions"><h2>Questions about your information</h2><p>Contact <a href={"mailto:" + site.email}>{site.email}</a> if you have questions about the information you shared or want to request access, correction or deletion.</p></section>
      </div>
    </div></section>
  </>;
}

