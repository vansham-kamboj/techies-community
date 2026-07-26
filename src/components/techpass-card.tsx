"use client";

import React, { forwardRef } from "react";
import { Shield } from "lucide-react";
import { FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";
import { QRCodeSVG } from "qrcode.react";

export interface TechPassCardProps {
  styleId: string;
  avatar: string | null;
  passId: string;
  name: string;
  role: string;
  org: string;
  tags: string[];
  github: string;
  linkedin: string;
  instagram: string;
  issued: string;
  isFormValid: boolean;
  techPassData: any;
  secureId: number | null;
}

export const TechPassCard = forwardRef<HTMLElement, TechPassCardProps>(
  (
    {
      styleId,
      avatar,
      passId,
      name,
      role,
      org,
      tags,
      github,
      linkedin,
      instagram,
      issued,
      isFormValid,
      techPassData,
      secureId,
    },
    ref
  ) => {
    const handleSpotlight = (e: React.MouseEvent<HTMLElement>) => {
      const target = e.currentTarget;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--x", `${e.clientX - rect.left}px`);
      target.style.setProperty("--y", `${e.clientY - rect.top}px`);
    };

    return (
      <article className="tp-card spotlight-card" data-style={styleId} ref={ref} onMouseMove={handleSpotlight}>
        <div className="tp-card-top">
          <span className="tp-brand">
            <Shield size={13} /> TECHIES
          </span>
          <span className="tp-verified">Community pass</span>
        </div>

        <div className="tp-identity">
          <span className="tp-photo">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" crossOrigin="anonymous" />
            ) : (
              "NO PHOTO"
            )}
          </span>
          <div>
            <span className="tp-id">ID: {passId}</span>
            <strong>{name || "Your name"}</strong>
            <span className="tp-role">{role}</span>
            <span className="tp-org">@ {org}</span>
          </div>
        </div>

        <span className="tp-section">Expertise matrix</span>
        <div className="tp-card-tags">
          {tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </div>

        <span className="tp-section">Network link</span>
        <div className="tp-network">
          <div className="tp-socials">
            {github && (
              <a href={github} aria-label="GitHub">
                <FaGithub size={13} />
              </a>
            )}
            {linkedin && (
              <a href={linkedin} aria-label="LinkedIn">
                <FaLinkedin size={13} />
              </a>
            )}
            {instagram && (
              <a href={instagram} aria-label="Instagram">
                <FaInstagram size={13} />
              </a>
            )}
            <span className="tp-issued">Issued: {issued}</span>
          </div>

          <div className="tp-qr" style={{ padding: "4px", background: "white", borderRadius: "6px", flexShrink: 0 }}>
            {passId !== "TECH-..." && isFormValid ? (
              <QRCodeSVG
                value={JSON.stringify(techPassData)}
                size={72}
                bgColor="#ffffff"
                fgColor="#000000"
                level="L"
              />
            ) : (
              <div style={{ width: 72, height: 72, display: "flex", alignItems: "center", justifyContent: "center", color: "#888", fontSize: "10px", textAlign: "center" }}>
                Required<br />Fields
              </div>
            )}
          </div>
        </div>

        <div className="tp-footer">
          <span>Techies network passport</span>
          <span>{secureId ? `№ ${String(secureId).padStart(4, "0")}` : "№ ----"}</span>
        </div>
      </article>
    );
  }
);

TechPassCard.displayName = "TechPassCard";
