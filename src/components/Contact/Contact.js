import React, { useState } from "react";
import { Container } from "react-bootstrap";
import { FiMail, FiCopy, FiCheck, FiPhone, FiGithub, FiLinkedin, FiDownload } from "react-icons/fi";
import SectionHeader from "../ui/SectionHeader";
import useCairoTime from "../../hooks/useCairoTime";
import { PROFILE, CV_FILE } from "../../data/profile";
import { L } from "../../i18n";

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return false;
  }
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const time = useCairoTime();

  const onCopy = async () => {
    if (await copyText(PROFILE.email)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <Container className="section-wrap">
      <div className="contact-card reveal">
        <SectionHeader
          index="06"
          eyebrow={L("contact", "تواصل")}
          title={L("Got a role or a product in mind?", "لديك وظيفة أو منتج في بالك؟")}
          accent={L("Let's build it.", "لنبنِه معًا.")}
          lead={L(
            "I'm always glad to talk about front-end roles, e-commerce products and performance work. Email is the fastest way to reach me.",
            "يسعدني دائمًا الحديث عن وظائف الواجهات الأمامية ومنتجات التجارة الإلكترونية وتحسين الأداء. البريد الإلكتروني أسرع طريقة للوصول إليّ."
          )}
          align="center"
        />

        <p className="contact-clock">
          <span className="contact-clock-dot" aria-hidden="true" />
          {L("It is", "الساعة الآن")} <time>{time}</time> {L("in Cairo right now", "في القاهرة")}
        </p>

        <div className="contact-actions">
          <a className="btn-gradient btn-lg" data-magnetic href={`mailto:${PROFILE.email}`}>
            <FiMail /> {PROFILE.email}
          </a>
          <button
            type="button"
            className="hero-ghost-btn"
            onClick={onCopy}
            aria-live="polite"
          >
            {copied ? (
              <>
                <FiCheck /> {L("Copied", "تم النسخ")}
              </>
            ) : (
              <>
                <FiCopy /> {L("Copy email", "نسخ البريد")}
              </>
            )}
          </button>
        </div>

        <ul className="contact-links">
          <li>
            <a href={PROFILE.phoneHref}>
              <FiPhone /> <span dir="ltr">{PROFILE.phone}</span>
            </a>
          </li>
          <li>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
              <FiLinkedin /> LinkedIn
            </a>
          </li>
          <li>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">
              <FiGithub /> GitHub
            </a>
          </li>
          <li>
            <a href={CV_FILE} target="_blank" rel="noreferrer">
              <FiDownload /> {L("CV (PDF)", "السيرة الذاتية (PDF)")}
            </a>
          </li>
        </ul>
      </div>
    </Container>
  );
}

export default Contact;
